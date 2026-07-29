import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getStatusCode = (error) => error?.response?.status || null;

export const isAuthError = (error) => {
  const status = getStatusCode(error);
  return status === 401 || status === 403;
};

export const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response?.data;
  const responseMessage =
    (typeof responseData === "string" ? responseData : null) ||
    responseData?.message ||
    responseData?.error ||
    responseData?.details;

  const status = getStatusCode(error);

  if (status === 401 || status === 403) {
    return "Your session is no longer valid. Please sign in again.";
  }

  if (status === 404) {
    return "We couldn't find what you were looking for.";
  }

  return responseMessage || error.message || fallbackMessage;
};

export const createFriendlyError = (error, fallbackMessage) => {
  const friendlyError = new Error(getErrorMessage(error, fallbackMessage));

  if (error?.response) {
    friendlyError.response = error.response;
  }

  if (error?.status) {
    friendlyError.status = error.status;
  }

  if (error?.code) {
    friendlyError.code = error.code;
  }

  friendlyError.cause = error;

  return friendlyError;
};
