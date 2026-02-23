
import axios from "axios";
import { API } from "../constants/apiEndpoints";
import { recordRequestStart, recordRequestEnd } from "../utils/loadingIndicator";

const rawBaseURL = typeof import.meta.env.VITE_API_BASE_URL === "string" ? import.meta.env.VITE_API_BASE_URL.trim() : "";
const baseURL = rawBaseURL || (import.meta.env.DEV
  ? "http://localhost:8000/api/v1"
  : "https://aroundu-application.onrender.com/api/v1");

const withCredentials = String(import.meta.env.VITE_API_WITH_CREDENTIALS || "")
  .trim()
  .toLowerCase() === "true";

// NOTE: VITE_API_BASE_URL overrides the fallback above.

export const AUTH_STORAGE_KEYS = {
  accessToken: "aroundu_access_token",
  refreshToken: "aroundu_refresh_token",
};

export const api = axios.create({
  baseURL,
  // Toggle this if you want to rely on httpOnly cookies (cross-site).
  withCredentials,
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

export function getStoredRefreshToken() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEYS.refreshToken);
  } catch {
    return null;
  }
}

function storeTokens({ accessToken, refreshToken }) {
  try {
    if (accessToken) localStorage.setItem(AUTH_STORAGE_KEYS.accessToken, accessToken);
    if (refreshToken) localStorage.setItem(AUTH_STORAGE_KEYS.refreshToken, refreshToken);
  } catch {
    // ignore
  }
}

// Bootstrap auth header from localStorage on first import.
const existingToken = getStoredAccessToken();
if (existingToken) setAuthToken(existingToken);

// Ensure each request has the latest token (e.g., after refresh/login).
api.interceptors.request.use((config) => {
  recordRequestStart();
  const token = getStoredAccessToken();
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    recordRequestEnd();
    return response;
  },
  async (error) => {
    recordRequestEnd();
    const status = error?.response?.status;
    const originalRequest = error?.config;

    if (status !== 401 || !originalRequest || originalRequest._retry) {
      throw error;
    }

    const refreshToken = getStoredRefreshToken();
    // If cookie auth is enabled, allow refresh via cookie even without localStorage.
    if (!refreshToken && !withCredentials) throw error;

    originalRequest._retry = true;

    try {
      // Use a raw axios call to avoid interceptor recursion.
      const refreshResp = await axios.post(
        `${baseURL}${API.USERS.REFRESH}`,
        refreshToken ? { refreshToken } : undefined,
        { withCredentials }
      );
      const payload = refreshResp?.data?.data ?? refreshResp?.data;

      const newAccessToken = payload?.accessToken;
      const newRefreshToken = payload?.newRefreshToken || payload?.refreshToken;

      if (!newAccessToken) throw error;

      storeTokens({ accessToken: newAccessToken, refreshToken: newRefreshToken });
      setAuthToken(newAccessToken);

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshErr) {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
        localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
      } catch {
        // ignore
      }
      setAuthToken(null);
      recordRequestEnd();
      throw refreshErr;
    }
  }
);
