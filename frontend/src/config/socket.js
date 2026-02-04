
import { io } from "socket.io-client";

function inferSocketUrl() {
  const fromEnv = import.meta.env.VITE_SOCKET_URL;
  if (fromEnv) return fromEnv;

  // If API baseURL is http://host:port/api/v1, sockets should connect to http://host:port
  const apiBase = import.meta.env.VITE_API_BASE_URL;
  if (apiBase && typeof apiBase === "string") {
    return apiBase.replace(/\/+api\/v1\/?$/i, "");
  }

  if (import.meta.env.DEV) return "http://localhost:8000";

  // eslint-disable-next-line no-console
  console.error("Missing VITE_SOCKET_URL (or VITE_API_BASE_URL). Configure it in Vercel env vars.");
  return "";
}

export const createSocket = (token) => {
  const url = inferSocketUrl();
  if (!url) {
    throw new Error("Socket server URL is not configured. Set VITE_SOCKET_URL or VITE_API_BASE_URL.");
  }

  return io(url, {
    autoConnect: false,
    transports: ["websocket"],
    auth: {
      token,
    },
  });
};