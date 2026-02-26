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

function safeToString(value) {
  if (value === null || value === undefined) return "";
  try {
    return String(value);
  } catch {
    return "";
  }
}

export function ChatActivityProvider({ children }) {
  const location = useLocation();
  const { onGroupMessage, onCommunityMessage, onTypingStatus, onNewPost } = useSocket();
  const { user } = useAuth();

  const currentUserId = user?._id || user?.id || null;
  const [unreadMap, setUnreadMap] = useState({});
  const [typingUsersMap, setTypingUsersMap] = useState({});
  const [activeRoom, setActiveRoom] = useState(null);

  const typingTimersRef = useRef(new Map());
  const beepedRoomsRef = useRef(new Set());
  const seenActivityRef = useRef(new Set());

  const isDashboardPath = String(location.pathname || "").startsWith("/dashboard");

  const rememberActivity = useCallback((dedupeKey) => {
    if (!dedupeKey) return false;
    const set = seenActivityRef.current;
    if (set.has(dedupeKey)) return false;
    set.add(dedupeKey);
    // Keep memory bounded
    if (set.size > 3000) {
      const next = new Set();
      let i = 0;
      for (const k of set) {
        // Keep the newest-ish 1500 keys (in insertion order).
        if (i++ > 1500) next.add(k);
      }
      seenActivityRef.current = next;
    }
    return true;
  }, []);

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
      const normalizedUserId = safeToString(userId);
      const normalizedCurrentUserId = safeToString(currentUserId);
      if (!normalizedUserId) return;
      if (normalizedUserId === normalizedCurrentUserId) return;
      const normalizedType = roomType === "community" ? "community" : "group";
      const normalizedId = safeToString(roomId);
      if (!normalizedId) return;
      const key = roomKey(normalizedType, normalizedId);
      if (!key) return;
      const normalizedUserName = safeToString(userName) || normalizedUserId;
      if (isTyping) {
        setTypingUsersMap((prev) => {
          const list = prev[key] || [];
          const filtered = list.filter((entry) => entry.userId !== normalizedUserId);
          return {
            ...prev,
            [key]: [...filtered, { userId: normalizedUserId, userName: normalizedUserName }].slice(-3),
          };
        });
        scheduleTypingTimer(key, normalizedUserId);
        return;
      }
      clearTypingTimer(key, normalizedUserId);
      setTypingUsersMap((prev) => {
        const list = prev[key] || [];
        if (!list.length) return prev;
        const nextList = list.filter((entry) => entry.userId !== normalizedUserId);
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

      const messageId = message?.id || message?._id || null;
      if (messageId) {
        const ok = rememberActivity(`${key}:message:${String(messageId)}`);
        if (!ok) return;
      }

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
        playNotificationBeep();
      }
    },
    [activeRoom, isDashboardPath, rememberActivity, roomKey]
  );

  const handleIncomingPost = useCallback(
    (payload) => {
      if (!payload) return;
      const roomType = payload?.communityId ? "community" : "group";
      const rawId = payload?.communityId || payload?.groupId;
      if (!rawId) return;
      const normalizedId = String(rawId);
      const key = roomKey(roomType, normalizedId);
      if (!key) return;

      const post = payload?.post;
      const postId = post?.id || post?._id || null;
      if (postId) {
        const ok = rememberActivity(`${key}:post:${String(postId)}`);
        if (!ok) return;
      }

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
        playNotificationBeep();
      }
    },
    [activeRoom, isDashboardPath, rememberActivity, roomKey]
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
    const offNewPost = onNewPost?.((payload) => {
      handleIncomingPost(payload);
    });
    return () => {
      offNewPost?.();
    };
  }, [handleIncomingPost, onNewPost]);

  useEffect(() => {
    return () => {
      typingTimersRef.current.forEach((timerId) => clearTimeout(timerId));
      typingTimersRef.current.clear();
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
