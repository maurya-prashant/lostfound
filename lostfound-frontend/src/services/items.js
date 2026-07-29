import { apiClient, createFriendlyError } from "./api";

const mapBackendType = (value) => {
  const normalized = String(value || "").toLowerCase();
  return normalized === "found" ? "found" : "lost";
};

const mapBackendStatus = (value) => {
  const normalized = String(value || "").toLowerCase();

  if (normalized === "matched") {
    return "matched";
  }

  if (normalized === "claimed" || normalized === "closed") {
    return "resolved";
  }

  return "active";
};

const mapBackendItem = (item, fallbackType) => {
  const type = mapBackendType(item?.type || item?.status || fallbackType);

  return {
    id: item?.id || item?.itemId || Date.now(),
    type,
    title: item?.title || "Untitled item",
    description: item?.description || "",
    category: item?.category || "General",
    location: item?.location || "Unknown location",
    date:
      item?.date ||
      item?.lostAt?.slice?.(0, 10) ||
      item?.foundAt?.slice?.(0, 10) ||
      "Not provided",
    status: mapBackendStatus(item?.status),
    reportedBy: item?.reportedBy || "Unknown",
  };
};

export const getItems = async () => {
  try {
    const { data } = await apiClient.get("/items/mine");
    const items = Array.isArray(data) ? data : data?.items || data?.content || [];
    return items.map((item) => mapBackendItem(item));
  } catch (error) {
    throw createFriendlyError(error, "Unable to load your items right now.");
  }
};

const mapAiMatch = (match) => ({
  itemId: match?.itemId || null,
  title: match?.title || "Untitled item",
  description: match?.description || "",
  location: match?.location || "Unknown location",
  category: match?.category || "General",
  type: mapBackendType(match?.type),
  score: typeof match?.score === "number" ? match.score : 0,
});

export const reportItem = async (item) => {
  const endpoint = item.type === "found" ? "/items/found" : "/items/report";

  try {
    const payload = {
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
    };

    const { data } = await apiClient.post(endpoint, payload);
    const createdItem = mapBackendItem(data, item.type);
    const matches = Array.isArray(data?.matches) ? data.matches.map(mapAiMatch) : [];

    return {
      createdItem,
      matches,
      message: data?.message || "Item reported successfully.",
    };
  } catch (error) {
    throw createFriendlyError(error, "Unable to report the item right now.");
  }
};
