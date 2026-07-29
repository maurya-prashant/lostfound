# Lost & Found System

An AI-powered Lost & Found platform that helps users recover lost belongings using semantic search and intelligent matching.

The system combines a **Spring Boot backend** for authentication, business logic, and database management with a **Python FastAPI AI microservice** that performs semantic similarity matching using Sentence Transformers.

---

##  Features

###  User Authentication
- Secure user registration and login
- JWT-based authentication
- BCrypt password encryption
- Protected REST APIs using Spring Security

###  Item Management
- Report Lost Items
- Report Found Items
- View your reported items
- Categorize items
- Store item location and description

###  AI-Powered Matching
- Semantic similarity using Sentence Transformers
- Hybrid scoring algorithm
- Cosine similarity search
- Category-aware matching
- Fuzzy location matching
- Top 10 potential matches

###  Email Notifications
- Automatic email alerts when a match is found
- Includes finder contact information
- Configurable SMTP support

---

#  System Architecture

```
                 React Frontend
                        │
                        ▼
              Spring Boot Backend
        (Authentication + Business Logic)
                        │
             REST API Communication
                        │
                        ▼
            Python FastAPI AI Service
        (Semantic Matching & Embeddings)
                        │
                        ▼
             Sentence Transformer Model
          all-MiniLM-L6-v2 (384 Dimensions)
```

---

# 🛠 Tech Stack

## Backend
- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- Maven
- MySQL
- REST APIs

## AI Service
- Python
- FastAPI
- Sentence Transformers
- scikit-learn
- RapidFuzz
- NumPy

## Frontend
- React
- Vite
- Axios

---

#  Project Structure

```
LostFound/
│
├── frontend/
│
├── backend/
│   ├── Controllers
│   ├── Services
│   ├── Security
│   ├── Repository
│   ├── Models
│   └── Configuration
│
├── ai-service/
│   ├── ai_service.py
│   ├── Matching Engine
│   ├── Embedding Generator
│   └── FastAPI Endpoints
│
└── README.md
```

---

#  Complete Workflow

## 1. User Registration

```
User
   │
   ▼
Spring Boot
   │
Validate Request
   │
Hash Password
   │
Save User
   │
Return Success
```

---

## 2. Login

```
User
   │
   ▼
Spring Boot
   │
Verify Password
   │
Generate JWT
   │
Return Token
```

---

## 3. Report Lost Item

```
Frontend

      │

POST /items/lost

      │

Spring Boot

      │

Save in MySQL

      │

Send Item to FastAPI

      │

Generate Embedding

      │

Search Found Items

      │

Return Top Matches

      │

Email User (if matched)
```

---

## 4. Report Found Item

Exactly the reverse process.

The newly reported found item is compared against all existing lost items.

---

#  AI Matching Engine

The AI service loads the following embedding model:

```
SentenceTransformer(
    "all-MiniLM-L6-v2"
)
```

Each item is converted into a **384-dimensional embedding vector**.

Example:

```
Title:
Blue Backpack

Description:
Contains a Dell laptop and charger.

↓

Embedding

[0.031, -0.582, 0.117, .... 384 values]
```

---

#  Hybrid Matching Algorithm

The final matching score combines three independent signals.

| Signal | Weight |
|---------|---------|
| Semantic Similarity | 70% |
| Category Match | +20% |
| Location Similarity | +10% |

Final Score

```
Score =
0.7 × Semantic Similarity
+ 0.2 × Category Match
+ 0.1 × Location Match
```

Only items with a score of **0.60 or higher** are considered valid matches.

---

#  FastAPI Endpoints

| Endpoint | Method | Purpose |
|----------|--------|----------|
| `/health` | GET | Health check |
| `/add` | POST | Store item embedding |
| `/match` | POST | Find similar items |
| `/reload` | POST | Reload all items after restart |

---

#  Authentication

Every protected request requires:

```
Authorization:
Bearer <JWT_TOKEN>
```

Spring Security validates the token before processing requests.

---

#  Email Notification Workflow

When AI finds a high-confidence match:

```
AI Service

      │

Matching Result

      │

Spring Boot

      │

Email Service

      │

Lost Item Owner
```

The email contains:

- Lost item
- Found item
- Match confidence
- Finder name
- Finder email
- Finder phone number

---

# Database

Main entities include:

- Users
- Items
- Authentication

Items contain:

- Title
- Description
- Category
- Location
- Status (LOST / FOUND)
- Reported User

---

#  Startup Synchronization

Since the AI service stores embeddings in memory, every restart requires reloading all existing items.

Spring Boot automatically:

- Loads all items from MySQL
- Calls the FastAPI `/reload` endpoint
- Recreates every embedding
- Synchronizes both services

---

# API Flow

```
React

↓

Spring Boot

↓

MySQL

↓

FastAPI

↓

Sentence Transformer

↓

Similarity Search

↓

Matching Result

↓

Email Notification
```

---

#  Future Improvements

- Store AI matches in the database
- Replace in-memory vectors with ChromaDB or Qdrant
- HTML email templates
- Refresh token authentication
- Improved error handling
- AI threshold tuning
- Match history dashboard

---

# Installation

## Clone Repository

```bash
git clone https://github.com/your-username/lost-found.git
```

---

## Backend

```bash
cd backend

mvn spring-boot:run
```

Runs on

```
http://localhost:8080
```

---

## AI Service

```bash
cd ai-service

pip install -r requirements.txt

uvicorn ai_service:app --reload --port 5000
```

Runs on

```
http://localhost:5000
```

Swagger UI

```
http://localhost:5000/docs
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

Runs on

```
http://localhost:5173
```

---

# Key Technologies

- Spring Boot
- Spring Security
- JWT Authentication
- FastAPI
- Sentence Transformers
- all-MiniLM-L6-v2
- Cosine Similarity
- RapidFuzz
- MySQL
- React
- Vite

---

# Author

**Prashant Maurya**

Built as an AI-powered Lost & Found platform using Spring Boot and FastAPI to intelligently match lost and found items through semantic search.
