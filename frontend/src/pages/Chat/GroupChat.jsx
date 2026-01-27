
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import { messageService } from "../../services/message.service";

export default function GroupChat() {
  const { groupId } = useParams();
  const { connected, joinGroupRoom, leaveGroupRoom, sendGroupMessage, onGroupMessage } = useSocket();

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
      setMessages((prev) => [...prev, m]);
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
          messages.map((m, idx) => {
            const senderObj = m?.senderId && typeof m.senderId === "object" ? m.senderId : null;
            const name = m?.senderName || senderObj?.name;
            const avatar = m?.senderAvatar || senderObj?.avatar;
            const initial = String(name || "M").trim().charAt(0).toUpperCase() || "M";

            return (
              <div
                key={m.id || m._id || idx}
                style={{ marginBottom: 10, display: "flex", gap: 10, alignItems: "flex-start" }}
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt=""
                    title={name || "Member"}
                    style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover", border: "1px solid #eee" }}
                  />
                ) : (
                  <div
                    title={name || "Member"}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      background: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      color: "#334155",
                      flex: "0 0 auto",
                    }}
                  >
                    {initial}
                  </div>
                )}

                <div style={{ flex: 1 }}>
                  {m.text ? <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div> : null}

                  {m.mediaUrl && (
                    <div style={{ marginTop: 6 }}>
                      {m.mediaType === "image" ? (
                        <img
                          src={m.mediaUrl}
                          alt="attachment"
                          style={{ maxWidth: 320, width: "100%", borderRadius: 10, border: "1px solid #eee" }}
                        />
                      ) : m.mediaType === "video" ? (
                        <video
                          src={m.mediaUrl}
                          controls
                          style={{ maxWidth: 320, width: "100%", borderRadius: 10, border: "1px solid #eee" }}
                        />
                      ) : (
                        <a href={m.mediaUrl} target="_blank" rel="noreferrer">
                          Open attachment
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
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
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            disabled={sending}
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
