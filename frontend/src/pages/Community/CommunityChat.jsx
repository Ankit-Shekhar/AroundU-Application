import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { communityService } from "../../services/community.service";
import { messageService } from "../../services/message.service";
import { useSocket } from "../../hooks/useSocket";
import { useChatActivity } from "../../contexts/ChatActivityContext";
import { useAuth } from "../../hooks/useAuth";
import MessageBubble from "../../components/chat/MessageBubble";
import FilePickerButton from "../../components/common/FilePickerButton";
import TypingIndicator from "../../components/chat/TypingIndicator";
import { formatTypingCopy, buildOtherChatsLabel } from "../../utils/chatIndicators";

const CATEGORY_LABELS = {
  sports: "Sports",
  fitness: "Fitness",
  social: "Social Causes",
};

export default function CommunityChat() {
  const { category } = useParams();
  const categoryKey = String(category || "").toLowerCase();
  const label = CATEGORY_LABELS[categoryKey] || "Community";

  const {
    connected,
    joinCommunityRoom,
    leaveCommunityRoom,
    sendCommunityMessage,
    onCommunityMessage,
    onMessageUpdated,
    sendTypingStatus,
  } = useSocket();

  const { user } = useAuth();
  const currentUserId = user?._id || user?.id || null;
  const { registerActiveRoom, clearActiveRoom, getTypingUsers, getOtherUnreadSummary } = useChatActivity();

  const [community, setCommunity] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const scrollRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const typingTimerRef = useRef(null);
  const typingActiveRef = useRef(false);

  function updateStickiness() {
    const el = scrollRef.current;
    if (!el) return;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = remaining < 140;
  }

  function scrollToBottom(behavior = "auto") {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }

  function resetTypingTimeout(targetCommunityId) {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = setTimeout(() => {
      stopTypingIndicator(targetCommunityId);
    }, 1600);
  }

  function stopTypingIndicator(targetCommunityId) {
    if (!targetCommunityId) return;
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (typingActiveRef.current) {
      sendTypingStatus?.({ roomType: "community", roomId: targetCommunityId, isTyping: false });
      typingActiveRef.current = false;
    }
  }

  function startTypingIndicator(targetCommunityId) {
    if (!targetCommunityId || !connected) return;
    if (!typingActiveRef.current) {
      sendTypingStatus?.({ roomType: "community", roomId: targetCommunityId, isTyping: true });
      typingActiveRef.current = true;
    }
    resetTypingTimeout(targetCommunityId);
  }

  function handleTypingInput(value) {
    if (!connected) return;
    if (!value.trim()) {
      stopTypingIndicator(community?.id);
      return;
    }
    startTypingIndicator(community?.id);
  }

  const canLoad = useMemo(() => ["sports", "fitness", "social"].includes(categoryKey), [categoryKey]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!canLoad) {
        setCommunity(null);
        setMessages([]);
        setLoading(false);
        setError("Invalid community category.");
        return;
      }

      setLoading(true);
      setError("");
      try {
        const c = await communityService.getByCategory(categoryKey);
        if (cancelled) return;
        setCommunity(c);

        const res = await messageService.communityHistory(c.id);
        if (cancelled) return;
        setMessages(res.messages || []);
      } catch {
        if (cancelled) return;
        setError("You must join this community to view chat.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [categoryKey, canLoad]);

  useEffect(() => {
    if (loading) return;
    scrollToBottom("auto");
  }, [loading]);

  useEffect(() => {
    if (loading) return;
    if (stickToBottomRef.current) scrollToBottom("smooth");
  }, [messages.length, loading]);

  useEffect(() => {
    const communityId = community?.id;
    if (!communityId) return;

    joinCommunityRoom(communityId);
    const off = onCommunityMessage((msg) => {
      if (!msg) return;
      if (String(msg.communityId) !== String(communityId)) return;

      setMessages((prev) => {
        const id = msg.id || msg._id;
        if (id && prev.some((m) => (m.id || m._id) === id)) return prev;
        return [...prev, msg];
      });
    });

    const offUpdated = onMessageUpdated?.((updatedMsg, payload) => {
      if (!updatedMsg) return;
      const msgRoom = payload?.roomId;
      const belongs =
        (updatedMsg.communityId && String(updatedMsg.communityId) === String(communityId)) ||
        (msgRoom && String(msgRoom) === String(communityId));
      if (!belongs) return;

      const id = updatedMsg.id || updatedMsg._id;
      if (!id) return;

      setMessages((prev) => prev.map((m) => ((m.id || m._id) === id ? updatedMsg : m)));
    });

    return () => {
      off?.();
      offUpdated?.();
      leaveCommunityRoom(communityId);
    };
  }, [community?.id, joinCommunityRoom, leaveCommunityRoom, onCommunityMessage, onMessageUpdated]);

  useEffect(() => {
    if (!community?.id) {
      clearActiveRoom();
      return;
    }
    registerActiveRoom({ roomType: "community", roomId: community.id });
    return () => {
      clearActiveRoom();
    };
  }, [community?.id, registerActiveRoom, clearActiveRoom]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      if (typingActiveRef.current) {
        sendTypingStatus?.({ roomType: "community", roomId: community?.id, isTyping: false });
        typingActiveRef.current = false;
      }
    };
  }, [connected, community?.id, sendTypingStatus]);

  function removeMessageById(messageId) {
    if (!messageId) return;
    setMessages((prev) => prev.filter((m) => (m.id || m._id) !== messageId));
  }

  function updateMessageInState(updated) {
    if (!updated) return;
    const id = updated.id || updated._id;
    if (!id) return;
    setMessages((prev) => prev.map((m) => ((m.id || m._id) === id ? updated : m)));
  }

  const canSend = useMemo(() => text.trim().length > 0 || !!mediaFile, [text, mediaFile]);

  const typingCopy = formatTypingCopy(getTypingUsers("community", community?.id));
  const otherUnreadSummary = getOtherUnreadSummary("community", community?.id);

  async function send() {
    if (!community?.id) return;
    if (!canSend) return;

    if (sending) return;

    const messageText = text.trim();
    const file = mediaFile;

    stopTypingIndicator(community?.id);

    setText("");
    setMediaFile(null);

    // Text-only: use socket for realtime.
    if (connected && !file) {
      sendCommunityMessage(community.id, messageText);
      return;
    }

    try {
      setSending(true);
      const m = await messageService.sendCommunity(community.id, { text: messageText, mediaFile: file });
      setMessages((prev) => [...prev, m]);
    } catch {
      setError("Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  function handleComposerChange(e) {
    const nextValue = e.target.value;
    setText(nextValue);
    handleTypingInput(nextValue);
  }

  function onComposerKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  async function joinThisCommunity() {
    setError("");
    try {
      await communityService.join(categoryKey);
      // reload after joining
      const c = await communityService.getByCategory(categoryKey);
      setCommunity(c);
      const res = await messageService.communityHistory(c.id);
      setMessages(res.messages || []);
    } catch {
      setError("Failed to join community.");
    }
  }

  return (
    <div className="h-[100dvh] max-w-3xl mx-auto p-4 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{label} Community Chat</h2>
          <div className={`mt-1 text-sm ${connected ? "text-emerald-600" : "text-slate-500"}`}>
            {connected ? "Connected" : "Connecting..."}
          </div>
          {otherUnreadSummary.rooms > 0 && (
            <div className="mt-2 inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              {buildOtherChatsLabel(otherUnreadSummary.rooms)}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Link className="text-slate-700 hover:underline" to={`/communities/${categoryKey}`}>Feed</Link>
          <span className="text-slate-300">|</span>
          <Link className="text-slate-700 hover:underline" to="/groups">Back</Link>
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <div>{error}</div>
          {error.includes("join") && canLoad && (
            <div className="mt-2">
              <button
                onClick={joinThisCommunity}
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Join community
              </button>
            </div>
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={updateStickiness}
        className="mt-3 flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3"
      >
        {loading ? (
          <div className="text-slate-600">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-slate-600">No messages yet. Start the conversation.</div>
        ) : (
          <div className="space-y-2">
            {messages.map((m, idx) => (
              <div key={m.id || m._id || idx} className="my-1">
                <MessageBubble
                  message={m}
                  currentUserId={currentUserId}
                  currentUserRole={user?.role}
                  onRemove={removeMessageById}
                  onUpdate={updateMessageInState}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
        {typingCopy && (
          <div className="mb-3">
            <TypingIndicator label={typingCopy} />
          </div>
        )}
        <textarea
          value={text}
          onChange={handleComposerChange}
          onKeyDown={onComposerKeyDown}
          placeholder="Message the community... (Enter to send, Shift+Enter for new line)"
          rows={2}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
          disabled={!community?.id || sending}
        />

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <FilePickerButton
            accept="image/*,video/*"
            disabled={!community?.id || sending}
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
          />
          {mediaFile && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">{mediaFile.name}</span>
              <button
                type="button"
                onClick={() => setMediaFile(null)}
                disabled={sending}
                className="text-xs font-medium text-slate-700 underline disabled:opacity-60"
              >
                Remove
              </button>
            </div>
          )}
          <button
            onClick={send}
            disabled={!canSend || !community?.id || sending}
            className="ml-auto rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
