
import { io } from "socket.io-client";

function inferSocketUrl() {
  const fromEnv = import.meta.env.VITE_SOCKET_URL;
  if (fromEnv) return fromEnv;

  // If API baseURL is http://host:port/api/v1, sockets should connect to http://host:port
  const apiBase = import.meta.env.VITE_API_BASE_URL;
  if (apiBase && typeof apiBase === "string") {
    return apiBase.replace(/\/+api\/v1\/?$/i, "");
  }

  return "https://aroundu-backend-93ay.onrender.com";
}

export const createSocket = (token) => {
  const url = inferSocketUrl();

  return io(url, {
    autoConnect: false,
    transports: ["websocket"],
    auth: {
      token,
    },
  });
};