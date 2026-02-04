
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import { messageService } from "../../services/message.service";
import { useAuth } from "../../hooks/useAuth";
import MessageBubble from "../../components/chat/MessageBubble";
import FilePickerButton from "../../components/common/FilePickerButton";

export default function GroupChat() {
  const { groupId } = useParams();
  const {
    connected,
    joinGroupRoom,
    leaveGroupRoom,
    sendGroupMessage,
    onGroupMessage,
    onMessageUpdated,
  } = useSocket();
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id || null;

  const [text, setText] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);

  const scrollRef = useRef(null);
  const stickToBottomRef = useRef(true);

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

  useEffect(() => {
    async function loadHistory() {
      setLoadingHistory(true);
      try {
        const res = await messageService.history(groupId);
        setMessages(res.messages || []);
      } finally {
        setLoadingHistory(false);
      }
    }
    loadHistory();
  }, [groupId]);

  useEffect(() => {
    if (loadingHistory) return;
    // On initial render/history load, always jump to latest.
    scrollToBottom("auto");
  }, [loadingHistory]);

  useEffect(() => {
    // Keep auto-scrolling only if user is already near bottom.
    if (loadingHistory) return;
    if (stickToBottomRef.current) scrollToBottom("smooth");
  }, [messages.length, loadingHistory]);

  useEffect(() => {
    joinGroupRoom(groupId);
    const off = onGroupMessage((msg) => {
      if (!msg) return;
      if (String(msg.groupId) !== String(groupId)) return;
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
        (updatedMsg.groupId && String(updatedMsg.groupId) === String(groupId)) ||
        (msgRoom && String(msgRoom) === String(groupId));
      if (!belongs) return;

      const id = updatedMsg.id || updatedMsg._id;
      if (!id) return;

      setMessages((prev) => prev.map((m) => ((m.id || m._id) === id ? updatedMsg : m)));
    });

    return () => {
      off?.();
      offUpdated?.();
      leaveGroupRoom(groupId);
    };
  }, [groupId, joinGroupRoom, leaveGroupRoom, onGroupMessage, onMessageUpdated]);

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

  async function send() {
    if (!canSend) return;
    if (sending) return;

    const messageText = text.trim();
    const file = mediaFile;

    setText("");
    setMediaFile(null);

    // Text-only: use socket for realtime.
    if (connected && !file) {
      sendGroupMessage(groupId, messageText);
      return;
    }

    // Media (and/or offline socket): use REST (supports multipart).
    setSending(true);
    try {
      const m = await messageService.send(groupId, { text: messageText, mediaFile: file });
      setMessages((prev) => {
        const id = m?.id || m?._id;
        if (id && prev.some((pm) => (pm?.id || pm?._id) === id)) return prev;
        return [...prev, m];
      });
    } finally {
      setSending(false);
    }
  }

  function onComposerKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="h-[100dvh] max-w-3xl mx-auto p-4 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Group Chat</h2>
          <div className={`mt-1 text-sm ${connected ? "text-emerald-600" : "text-slate-500"}`}>
            {connected ? "Connected" : "Connecting..."}
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={updateStickiness}
        className="mt-3 flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3"
      >
        {loadingHistory ? (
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
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onComposerKeyDown}
          placeholder="Message the group... (Enter to send, Shift+Enter for new line)"
          rows={2}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
          disabled={sending}
        />

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <FilePickerButton
            accept="image/*,video/*"
            disabled={sending}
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
            disabled={!canSend || sending}
            className="ml-auto rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
