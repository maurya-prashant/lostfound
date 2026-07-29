from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Any
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from rapidfuzz import fuzz
import numpy as np

# CREATE FASTAPI APP

app = FastAPI()


# LOAD AI MODEL
# Loads once on startup, not on every request

print("Loading AI Model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
print("Model Loaded Successfully")


#  IN-MEMORY STORAGE
# Wiped on every restart — Spring Boot calls /reload on
# startup to repopulate this (via AiServiceSync.java)

items = []
vectors = []


# PYDANTIC MODELS (replaces Flask's request.get_json())
# FastAPI auto-validates and parses the request body

class ItemRequest(BaseModel):
    title: str = ""
    description: str = ""
    category: str = ""
    location: str = ""
    type: str  # "lost" or "found"

class ReloadRequest(BaseModel):
    items: list[dict[str, Any]] = []



# HEALTH CHECK
@app.get("/health")
def health():
    return {
        "status": "AI Service Running",
        "items_in_memory": len(items)
    }



# ADD ITEM
# Called by AiClientService.addItem() after every DB save

@app.post("/add")
def add_item(data: ItemRequest):
    if data.type not in {"lost", "found"}:
        raise HTTPException(status_code=400, detail="type must be 'lost' or 'found'")

    item_data = {
        "title": data.title,
        "description": data.description,
        "category": data.category,
        "location": data.location,
        "type": data.type,
    }

    combined_text = f"{data.title} {data.description}".lower()
    embedding = model.encode(combined_text)

    items.append(item_data)
    vectors.append(embedding)

    return {"message": "Item stored successfully", "item": item_data}


# MATCH ITEM
# Called by AiClientService.matchItem() to find matches
# Only compares against OPPOSITE type (lost↔found)

@app.post("/match")
def match_item(data: ItemRequest):
    if data.type not in {"lost", "found"}:
        raise HTTPException(status_code=400, detail="type must be 'lost' or 'found'")

    opposite_type = "found" if data.type == "lost" else "lost"

    query_text = f"{data.title} {data.description}".lower()
    query_vector = model.encode(query_text)

    if not vectors:
        return {"matches": []}

    similarity_scores = cosine_similarity([query_vector], vectors)[0]
    matches = []

    for i, score in enumerate(similarity_scores):
        item = items[i]

        if item.get("type") != opposite_type:
            continue

        hybrid_score = float(score) * 0.7

        if data.category and item.get("category"):
            if data.category.lower() == item["category"].lower():
                hybrid_score += 0.2

        if data.location and item.get("location"):
            loc_score = fuzz.token_sort_ratio(
                data.location.lower(),
                item["location"].lower()
            ) / 100.0
            hybrid_score += 0.1 * loc_score

        if hybrid_score >= 0.6:
            matches.append({
                "item": item,
                "score": round(hybrid_score, 2)
            })

    matches.sort(key=lambda x: x["score"], reverse=True)
    return {"matches": matches[:10]}



# RELOAD
# Called by AiServiceSync.java once on Spring Boot startup
# Repopulates Flask memory from MySQL via Spring Boot

@app.post("/reload")
def reload_items(data: ReloadRequest):
    global items, vectors
    items = []
    vectors = []

    for item in data.items:
        title = item.get("title", "")
        description = item.get("description", "")
        combined_text = f"{title} {description}".lower()
        embedding = model.encode(combined_text)
        items.append(item)
        vectors.append(embedding)

    return {"message": f"Reloaded {len(items)} items successfully"}



# ENTRY POINT
# Use --reload for dev (auto-restarts on code changes)
# For production: remove --reload, increase --workers

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("ai_service:app", host="0.0.0.0", port=5000, reload=True)