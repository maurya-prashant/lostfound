import { apiClient, createFriendlyError } from "./api";

const AUTH_TOKEN_KEY = "token";
const AUTH_USER_KEY = "user";

const readJson = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

const writeSession = ({ token, user }) => {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
};

const normalizeUser = (payload, fallbackEmail = "") => {
  const source = payload?.user || payload || {};

  return {
    id: source.id || source.userId || null,
    email: source.email || fallbackEmail,
    username:
      source.name ||
      source.username ||
      source.name ||
      (source.email || fallbackEmail || "").split("@")[0] ||
      "user",
  };
};

export const getStoredSession = () => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const user = readJson(AUTH_USER_KEY);

  if (!token || !user) {
    return { token: null, user: null };
  }

  return { token, user };
};

export const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Please fill in all fields");
  }

  try {
    const { data } = await apiClient.post("/auth/login", { email, password });
    const token = data?.token || data?.jwt || data?.accessToken || (typeof data === "string" ? data : null);

    if (!token) {
      throw new Error("Login succeeded but no token was returned by the backend.");
    }

    const session = {
      token,
      user: normalizeUser(data, email),
    };

    writeSession(session);
    return session;
  } catch (error) {
    throw createFriendlyError(error, "Login failed. Please try again.");
  }
};

export const register = async ({ username, email, password, confirmPassword }) => {
  if (!username || !email || !password || !confirmPassword) {
    throw new Error("Please fill in all fields");
  }

  if (password !== confirmPassword) {
    throw new Error("Passwords do not match");
  }

  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  try {
    const { data } = await apiClient.post("/auth/register", {
      name: username,
      email,
      password,
      contact: null,
    });

    return {
      token: null,
      user: null,
      registeredUser: normalizeUser(data, email),
    };
  } catch (error) {
    throw createFriendlyError(error, "Registration failed. Please try again.");
  }
};

export const logout = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
};
