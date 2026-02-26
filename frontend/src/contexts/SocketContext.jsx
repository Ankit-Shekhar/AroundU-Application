/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useEffect, useMemo, useRef, useState } from "react";
import { createSocket } from "../config/socket";

export const SocketContext = createContext(null);

export default function SocketProvider({ token, isAuthed, children }) {
  const socketRef = useRef(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const connected = isAuthed && socketConnected;

  useEffect(() => {
    if (!isAuthed) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // Create and connect after login
    socketRef.current = createSocket(token);
    const nextSocket = socketRef.current;

    nextSocket.on("connect", () => setSocketConnected(true));
    nextSocket.on("disconnect", () => setSocketConnected(false));
    nextSocket.on("connect_error", () => setSocketConnected(false));

    nextSocket.connect();

    return () => {
      nextSocket.disconnect();
      nextSocket.off("connect");
      nextSocket.off("disconnect");
      nextSocket.off("connect_error");
      if (socketRef.current === nextSocket) {
        socketRef.current = null;
      }
    };
  }, [isAuthed, token]);

  function normalizeIncomingMessage(payload) {
    // Socket server can emit either:
    // - { _id, groupId, senderId, text, ... }
    // - { groupId, message: { ... } }
    // - { communityId, message: { ... } }
    if (!payload) return payload;
    if (payload.message && typeof payload.message === "object") {
      return payload.message;
    }
    return payload;
  }

  const value = useMemo(
    () => ({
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

      joinCommunityRoom(communityId) {
        socketRef.current?.emit("joinCommunity", { communityId });
      },
      leaveCommunityRoom(communityId) {
        socketRef.current?.emit("leaveCommunity", { communityId });
      },
      sendCommunityMessage(communityId, text) {
        socketRef.current?.emit("sendCommunityMessage", { communityId, text });
      },
      onCommunityMessage(handler) {
        const wrapped = (payload) => {
          const msg = normalizeIncomingMessage(payload);
          handler?.(msg);
        };
        socketRef.current?.on("newMessage", wrapped);
        return () => socketRef.current?.off("newMessage", wrapped);
      },

      onMessageUpdated(handler) {
        const wrapped = (payload) => {
          const msg = normalizeIncomingMessage(payload);
          handler?.(msg, payload);
        };
        socketRef.current?.on("messageUpdated", wrapped);
        return () => socketRef.current?.off("messageUpdated", wrapped);
      },

      onPostDeleted(handler) {
        const wrapped = (payload) => handler?.(payload);
        socketRef.current?.on("postDeleted", wrapped);
        return () => socketRef.current?.off("postDeleted", wrapped);
      },

	  onNewPost(handler) {
		const wrapped = (payload) => handler?.(payload);
		socketRef.current?.on("newPost", wrapped);
		return () => socketRef.current?.off("newPost", wrapped);
	  },

      sendTypingStatus(payload) {
        if (!payload) return;
        const normalizedRoomType = payload.roomType === "community" ? "community" : "group";
        socketRef.current?.emit("typingStatus", {
          ...payload,
          roomType: normalizedRoomType,
          roomId: payload.roomId,
          isTyping: Boolean(payload.isTyping),
        });
      },
      onTypingStatus(handler) {
        const wrapped = (payload) => handler?.(payload);
        socketRef.current?.on("typingStatus", wrapped);
        return () => socketRef.current?.off("typingStatus", wrapped);
      },
    }),
    [connected]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
