
import React, { createContext, useEffect, useMemo, useRef, useState } from "react";
import { createSocket } from "../config/socket";

export const SocketContext = createContext(null);

export default function SocketProvider({ token, isAuthed, children }) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!isAuthed) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      return;
    }

    // Create and connect after login
    socketRef.current = createSocket(token);
    const socket = socketRef.current;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));

    socket.connect();

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.disconnect();
    };
  }, [isAuthed, token]);

  function normalizeIncomingMessage(payload) {
    // Socket server can emit either:
    // - { _id, groupId, senderId, text, ... }
    // - { groupId, message: { ... } }
    if (!payload) return payload;
    if (payload.message && typeof payload.message === "object") {
      return payload.message;
    }
    return payload;
  }

  const value = useMemo(
    () => ({
      socket: socketRef.current,
      connected,
      joinGroupRoom(groupId) {
        socketRef.current?.emit("joinGroup", { groupId });
      },
      leaveGroupRoom(groupId) {
        socketRef.current?.emit("leaveGroup", { groupId });
      },
      sendGroupMessage(groupId, text) {
        socketRef.current?.emit("sendMessage", { groupId, text });
      },
      onGroupMessage(handler) {
        const wrapped = (payload) => {
          const msg = normalizeIncomingMessage(payload);
          handler?.(msg);
        };
        socketRef.current?.on("newMessage", wrapped);
        return () => socketRef.current?.off("newMessage", wrapped);
      },
    }),
    [connected]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
