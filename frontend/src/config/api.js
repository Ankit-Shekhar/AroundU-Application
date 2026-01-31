
import axios from "axios";
import { API } from "../constants/apiEndpoints";

const baseURL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://aroundu-backend-93ay.onrender.com/api/v1";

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
  const token = getStoredAccessToken();
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalRequest = error?.config;

    if (status !== 401 || !originalRequest || originalRequest._retry) {
      throw error;
    }

    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) {
      throw error;
    }

    originalRequest._retry = true;

    try {
      // Use a raw axios call to avoid interceptor recursion.
      const refreshResp = await axios.post(`${baseURL}${API.USERS.REFRESH}`, { refreshToken });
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
      throw refreshErr;
    }
  }
);
