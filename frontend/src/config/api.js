<<<<<<< HEAD
import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
  baseURL,
  withCredentials: true, // supports HttpOnly cookie auth (recommended if backend uses it)
});

export function setAuthToken(token) {
  // Only used if backend sends JWT to client (less secure than HttpOnly cookies).
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}
=======
import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
  baseURL,
  withCredentials: true, // supports HttpOnly cookie auth (recommended if backend uses it)
});

export function setAuthToken(token) {
  // Only used if backend sends JWT to client (less secure than HttpOnly cookies).
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
