
import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

export const AUTH_STORAGE_KEYS = {
  accessToken: "aroundu_access_token",
  refreshToken: "aroundu_refresh_token",
};

export const api = axios.create({
  baseURL,
  // This app uses Authorization: Bearer <token>.
  // Keep cookies disabled to avoid CORS credential pitfalls during local dev.
  withCredentials: false,
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

export function getStoredAccessToken() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
  } catch {
    return null;
  }
}

// Bootstrap auth header from localStorage on first import.
const existingToken = getStoredAccessToken();
if (existingToken) setAuthToken(existingToken);

// Ensure each request has the latest token (e.g., after refresh/login).
api.interceptors.request.use((config) => {
  const token = getStoredAccessToken();
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
