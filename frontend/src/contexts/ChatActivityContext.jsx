/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import { useAuth } from "../hooks/useAuth";
import { playNotificationBeep } from "../utils/notificationSound";

const ChatActivityContext = createContext(null);

export function ChatActivityProvider({ children }) {
  const location = useLocation();
  const { onGroupMessage, onCommunityMessage, onTypingStatus } = useSocket();
  const { user } = useAuth();

  const currentUserId = user?._id || user?.id || null;
  const [unreadMap, setUnreadMap] = useState({});
  const [typingUsersMap, setTypingUsersMap] = useState({});
  const [activeRoom, setActiveRoom] = useState(null);

  const typingTimersRef = useRef(new Map());
  const beepedRoomsRef = useRef(new Set());
  const pendingBeepRef = useRef(false);
  const pendingBeepHandlerRef = useRef(null);
  const dashboardPathRef = useRef(false);

  const isDashboardPath = String(location.pathname || "").startsWith("/dashboard");

  const cancelPendingBeep = useCallback(() => {
    if (typeof window === "undefined") return;
    pendingBeepRef.current = false;
    const handler = pendingBeepHandlerRef.current;
    if (handler) {
      window.removeEventListener("pointerdown", handler);
      window.removeEventListener("keydown", handler);
      pendingBeepHandlerRef.current = null;
    }
  }, []);

  useEffect(() => {
    dashboardPathRef.current = isDashboardPath;
    if (!isDashboardPath) {
      cancelPendingBeep();
    }
    return () => {
      // Provider unmount cleanup
      cancelPendingBeep();
    };
  }, [isDashboardPath, cancelPendingBeep]);

  const scheduleBeepOnNextInteraction = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!dashboardPathRef.current) return;
    pendingBeepRef.current = true;
    if (pendingBeepHandlerRef.current) return;

    const handler = () => {
      if (!dashboardPathRef.current) {
        cancelPendingBeep();
        return;
      }
      if (!pendingBeepRef.current) {
        cancelPendingBeep();
        return;
      }
      const ok = playNotificationBeep();
      if (ok) {
        pendingBeepRef.current = false;
        cancelPendingBeep();
      }
    };

    pendingBeepHandlerRef.current = handler;
    window.addEventListener("pointerdown", handler, { once: true });
    window.addEventListener("keydown", handler, { once: true });
  }, [cancelPendingBeep]);

  const roomKey = useCallback((roomType, roomId) => {
    if (!roomType || !roomId) return null;
    return `${roomType}:${roomId}`;
  }, []);

  const markRoomRead = useCallback(
    (roomType, roomId) => {
      const key = roomKey(roomType, roomId);
      if (!key) return;
      setUnreadMap((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      beepedRoomsRef.current.delete(key);
    },
    [roomKey]
  );

  const registerActiveRoom = useCallback(
    (info) => {
      if (!info?.roomType || !info?.roomId) return;
      setActiveRoom(info);
      markRoomRead(info.roomType, info.roomId);
    },
    [markRoomRead]
  );

  const clearActiveRoom = useCallback(() => {
    setActiveRoom(null);
  }, []);

  const getUnreadCount = useCallback(
    (roomType, roomId) => {
      const key = roomKey(roomType, roomId);
      if (!key) return 0;
      return unreadMap[key] || 0;
    },
    [roomKey, unreadMap]
  );

  const getOtherUnreadSummary = useCallback(
    (roomType, roomId) => {
      const activeKey = roomKey(roomType, roomId);
      let rooms = 0;
      let totalMessages = 0;
      Object.entries(unreadMap).forEach(([key, value]) => {
        if (!value || key === activeKey) return;
        rooms += 1;
        totalMessages += value;
      });
      return { rooms, totalMessages };
    },
    [roomKey, unreadMap]
  );

  const getTypingUsers = useCallback(
    (roomType, roomId) => {
      const key = roomKey(roomType, roomId);
      if (!key) return [];
      return (typingUsersMap[key] || []).map((entry) => entry.userName || entry.userId);
    },
    [roomKey, typingUsersMap]
  );

  const clearTypingTimer = useCallback((key, userId) => {
    const timerKey = `${key}:${userId}`;
    const timerId = typingTimersRef.current.get(timerKey);
    if (timerId) {
      clearTimeout(timerId);
      typingTimersRef.current.delete(timerKey);
    }
  }, []);

  const scheduleTypingTimer = useCallback(
    (key, userId) => {
      clearTypingTimer(key, userId);
      const timerKey = `${key}:${userId}`;
      const timerId = setTimeout(() => {
        typingTimersRef.current.delete(timerKey);
        setTypingUsersMap((prev) => {
          const list = prev[key] || [];
          if (!list.length) return prev;
          const nextList = list.filter((entry) => entry.userId !== userId);
          if (!nextList.length) {
            const next = { ...prev };
            delete next[key];
            return next;
          }
          return { ...prev, [key]: nextList };
        });
      }, 3000);
      typingTimersRef.current.set(timerKey, timerId);
    },
    [clearTypingTimer]
  );

  const handleTypingStatus = useCallback(
    (payload) => {
      if (!payload) return;
      const { roomType, roomId, userId, userName, isTyping } = payload;
      if (!roomType || !roomId || !userId) return;
      if (userId === currentUserId) return;
      const normalizedType = roomType === "community" ? "community" : "group";
      const normalizedId = String(roomId);
      const key = roomKey(normalizedType, normalizedId);
      if (!key) return;
      if (isTyping) {
        setTypingUsersMap((prev) => {
          const list = prev[key] || [];
          const filtered = list.filter((entry) => entry.userId !== userId);
          return {
            ...prev,
            [key]: [...filtered, { userId, userName: userName || userId }].slice(-3),
          };
        });
        scheduleTypingTimer(key, userId);
        return;
      }
      clearTypingTimer(key, userId);
      setTypingUsersMap((prev) => {
        const list = prev[key] || [];
        if (!list.length) return prev;
        const nextList = list.filter((entry) => entry.userId !== userId);
        if (!nextList.length) {
          const next = { ...prev };
          delete next[key];
          return next;
        }
        return { ...prev, [key]: nextList };
      });
    },
    [clearTypingTimer, currentUserId, roomKey, scheduleTypingTimer]
  );

  const handleIncomingMessage = useCallback(
    (message, roomType) => {
      if (!message) return;
      const rawId = roomType === "community" ? message?.communityId : message?.groupId;
      if (!rawId) return;
      const normalizedId = String(rawId);
      const key = roomKey(roomType, normalizedId);
      if (!key) return;
      if (activeRoom?.roomType === roomType && activeRoom?.roomId === normalizedId) {
        return;
      }
      setUnreadMap((prev) => {
        const next = { ...prev };
        next[key] = (next[key] || 0) + 1;
        return next;
      });
      if (isDashboardPath && !beepedRoomsRef.current.has(key)) {
        beepedRoomsRef.current.add(key);
        const ok = playNotificationBeep();
        if (!ok) scheduleBeepOnNextInteraction();
      }
    },
    [activeRoom, isDashboardPath, roomKey, scheduleBeepOnNextInteraction]
  );

  useEffect(() => {
    const offGroup = onGroupMessage?.((msg) => {
      if (!msg?.groupId) return;
      handleIncomingMessage(msg, "group");
    });
    return () => {
      offGroup?.();
    };
  }, [handleIncomingMessage, onGroupMessage]);

  useEffect(() => {
    const offCommunity = onCommunityMessage?.((msg) => {
      if (!msg?.communityId) return;
      handleIncomingMessage(msg, "community");
    });
    return () => {
      offCommunity?.();
    };
  }, [handleIncomingMessage, onCommunityMessage]);

  useEffect(() => {
    const offTyping = onTypingStatus?.((payload) => {
      handleTypingStatus(payload);
    });
    return () => {
      offTyping?.();
    };
  }, [handleTypingStatus, onTypingStatus]);

  useEffect(() => {
    const timers = typingTimersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({
      activeRoom,
      registerActiveRoom,
      clearActiveRoom,
      markRoomRead,
      getUnreadCount,
      getOtherUnreadSummary,
      getTypingUsers,
    }),
    [
      activeRoom,
      registerActiveRoom,
      clearActiveRoom,
      markRoomRead,
      getUnreadCount,
      getOtherUnreadSummary,
      getTypingUsers,
    ]
  );

  return <ChatActivityContext.Provider value={value}>{children}</ChatActivityContext.Provider>;
}

export function useChatActivity() {
  const context = useContext(ChatActivityContext);
  if (!context) {
    throw new Error("useChatActivity must be used within ChatActivityProvider");
  }
  return context;
}
