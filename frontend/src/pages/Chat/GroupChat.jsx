<<<<<<< HEAD
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import { messageService } from "../../services/message.service";

export default function GroupChat() {
  const { groupId } = useParams();
  const { connected, joinGroupRoom, leaveGroupRoom, sendGroupMessage, onGroupMessage } = useSocket();

  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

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
      if (msg.groupId !== groupId) return;
      setMessages((prev) => [...prev, msg]);
    });
    return () => {
      off?.();
      leaveGroupRoom(groupId);
    };
  }, [groupId, joinGroupRoom, leaveGroupRoom, onGroupMessage]);

  const canSend = useMemo(() => text.trim().length > 0, [text]);

  function send() {
    if (!canSend) return;
    sendGroupMessage(groupId, text.trim());
    setText("");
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
          marginBottom: 12,
        }}
      >
        {loadingHistory ? (
          <div>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div>No messages yet. Start the conversation.</div>
        ) : (
          messages.map((m, idx) => (
            <div key={m.id || idx} style={{ marginBottom: 8 }}>
              <b>{m.senderName || "Member"}:</b> {m.text}
            </div>
          ))
        )}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message the group..."
          style={{ flex: 1, padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
        />
        <button onClick={send} disabled={!canSend}>
          Send
        </button>
      </div>
    </div>
  );
}
=======
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import { messageService } from "../../services/message.service";

export default function GroupChat() {
  const { groupId } = useParams();
  const { connected, joinGroupRoom, leaveGroupRoom, sendGroupMessage, onGroupMessage } = useSocket();

  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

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
      if (msg.groupId !== groupId) return;
      setMessages((prev) => [...prev, msg]);
    });
    return () => {
      off?.();
      leaveGroupRoom(groupId);
    };
  }, [groupId, joinGroupRoom, leaveGroupRoom, onGroupMessage]);

  const canSend = useMemo(() => text.trim().length > 0, [text]);

  function send() {
    if (!canSend) return;
    sendGroupMessage(groupId, text.trim());
    setText("");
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
          marginBottom: 12,
        }}
      >
        {loadingHistory ? (
          <div>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div>No messages yet. Start the conversation.</div>
        ) : (
          messages.map((m, idx) => (
            <div key={m.id || idx} style={{ marginBottom: 8 }}>
              <b>{m.senderName || "Member"}:</b> {m.text}
            </div>
          ))
        )}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message the group..."
          style={{ flex: 1, padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
        />
        <button onClick={send} disabled={!canSend}>
          Send
        </button>
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
