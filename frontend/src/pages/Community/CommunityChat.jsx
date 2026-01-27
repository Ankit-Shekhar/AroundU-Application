import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { communityService } from "../../services/community.service";
import { messageService } from "../../services/message.service";
import { useSocket } from "../../hooks/useSocket";

const CATEGORY_LABELS = {
  sports: "Sports",
  fitness: "Fitness",
  social: "Social Causes",
};

export default function CommunityChat() {
  const { category } = useParams();
  const categoryKey = String(category || "").toLowerCase();
  const label = CATEGORY_LABELS[categoryKey] || "Community";

  const { connected, joinCommunityRoom, leaveCommunityRoom, sendCommunityMessage, onCommunityMessage } =
    useSocket();

  const [community, setCommunity] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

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

    return () => {
      off?.();
      leaveCommunityRoom(communityId);
    };
  }, [community?.id, joinCommunityRoom, leaveCommunityRoom, onCommunityMessage]);

  const canSend = useMemo(() => text.trim().length > 0 || !!mediaFile, [text, mediaFile]);

  async function send() {
    if (!community?.id) return;
    if (!canSend) return;

    if (sending) return;

    const messageText = text.trim();
    const file = mediaFile;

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
    <div style={{ maxWidth: 900, margin: "20px auto", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>{label} Community Chat</h2>
          <div style={{ color: connected ? "green" : "#777", marginTop: 6 }}>
            {connected ? "Connected" : "Connecting..."}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <Link to={`/communities/${categoryKey}`}>Feed</Link>
          <span style={{ color: "#999" }}>|</span>
          <Link to="/groups">Back</Link>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: 12, padding: 10, background: "#fee", border: "1px solid #fbb", borderRadius: 10 }}>
          {error}
          {error.includes("join") && canLoad && (
            <div style={{ marginTop: 10 }}>
              <button onClick={joinThisCommunity}>Join community</button>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 12, border: "1px solid #ddd", borderRadius: 10, padding: 12, minHeight: 280 }}>
        {loading ? (
          <div>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div>No messages yet. Start the conversation.</div>
        ) : (
          messages.map((m, idx) => (
            <div
              key={m.id || m._id || idx}
              style={{ marginBottom: 10, display: "flex", gap: 10, alignItems: "flex-start" }}
            >
              {(() => {
                const senderObj = m?.senderId && typeof m.senderId === "object" ? m.senderId : null;
                const name = m?.senderName || senderObj?.name;
                const avatar = m?.senderAvatar || senderObj?.avatar;
                const initial = String(name || "M").trim().charAt(0).toUpperCase() || "M";

                return avatar ? (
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
                );
              })()}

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
          ))
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onComposerKeyDown}
          placeholder="Message the community... (Enter to send, Shift+Enter for new line)"
          rows={2}
          style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ccc", resize: "vertical" }}
          disabled={!community?.id || sending}
        />

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            disabled={!community?.id || sending}
          />
          {mediaFile && (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#555" }}>{mediaFile.name}</span>
              <button type="button" onClick={() => setMediaFile(null)} disabled={sending}>
                Remove
              </button>
            </div>
          )}
          <button onClick={send} disabled={!canSend || !community?.id || sending}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
