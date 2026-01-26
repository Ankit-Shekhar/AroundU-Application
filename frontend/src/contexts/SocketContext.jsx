<<<<<<< HEAD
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

    socket.connect();

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [isAuthed, token]);

  const value = useMemo(
    () => ({
      socket: socketRef.current,
      connected,
      joinGroupRoom(groupId) {
        socketRef.current?.emit("group:join", { groupId });
      },
      leaveGroupRoom(groupId) {
        socketRef.current?.emit("group:leave", { groupId });
      },
      sendGroupMessage(groupId, text) {
        socketRef.current?.emit("group:message", { groupId, text });
      },
      onGroupMessage(handler) {
        socketRef.current?.on("group:message", handler);
        return () => socketRef.current?.off("group:message", handler);
      },
    }),
    [connected]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
=======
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

    socket.connect();

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [isAuthed, token]);

  const value = useMemo(
    () => ({
      socket: socketRef.current,
      connected,
      joinGroupRoom(groupId) {
        socketRef.current?.emit("group:join", { groupId });
      },
      leaveGroupRoom(groupId) {
        socketRef.current?.emit("group:leave", { groupId });
      },
      sendGroupMessage(groupId, text) {
        socketRef.current?.emit("group:message", { groupId, text });
      },
      onGroupMessage(handler) {
        socketRef.current?.on("group:message", handler);
        return () => socketRef.current?.off("group:message", handler);
      },
    }),
    [connected]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
