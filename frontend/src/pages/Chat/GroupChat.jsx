
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import { messageService } from "../../services/message.service";
import { useAuth } from "../../hooks/useAuth";
import MessageBubble from "../../components/chat/MessageBubble";
import FilePickerButton from "../../components/common/FilePickerButton";

export default function GroupChat() {
  const { groupId } = useParams();
  const { connected, joinGroupRoom, leaveGroupRoom, sendGroupMessage, onGroupMessage } = useSocket();
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id || null;

  const [text, setText] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);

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
    return () => {
      off?.();
      leaveGroupRoom(groupId);
    };
  }, [groupId, joinGroupRoom, leaveGroupRoom, onGroupMessage]);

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
    <div style={{ maxWidth: 900, margin: "20px auto", padding: 16 }}>
      <h2>Group Chat</h2>
      <div style={{ marginBottom: 10, color: connected ? "green" : "#777" }}>
        {connected ? "Connected" : "Connecting..."}
      </div>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 10,
          padding: 12,
          minHeight: 280,
          overflowY: "auto",
        }}
      >
        {loadingHistory ? (
          <div>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div>No messages yet. Start the conversation.</div>
        ) : (
          <div className="space-y-2">
            {messages.map((m, idx) => (
              <div key={m.id || m._id || idx} className="my-1">
                <MessageBubble message={m} currentUserId={currentUserId} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onComposerKeyDown}
          placeholder="Message the group... (Enter to send, Shift+Enter for new line)"
          rows={2}
          style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ccc", resize: "vertical" }}
          disabled={sending}
        />

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
		  <FilePickerButton
			accept="image/*,video/*"
			disabled={sending}
			onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
		  />
          {mediaFile && (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#555" }}>{mediaFile.name}</span>
              <button type="button" onClick={() => setMediaFile(null)} disabled={sending}>
                Remove
              </button>
            </div>
          )}
          <button onClick={send} disabled={!canSend || sending}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
