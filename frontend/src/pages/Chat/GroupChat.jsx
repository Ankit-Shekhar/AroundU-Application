
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSocket } from "../../hooks/useSocket";
import { messageService } from "../../services/message.service";
import { groupService } from "../../services/group.service";
import { useAuth } from "../../hooks/useAuth";
import MessageBubble from "../../components/chat/MessageBubble";
import FilePickerButton from "../../components/common/FilePickerButton";
import MapView from "../../components/map/MapView";
import { formatDistance, formatDuration, getOsrmRoute } from "../../utils/osrm";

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
  const currentUserRole = user?.role || null;
  const isSuperAdmin = String(currentUserRole || "") === "superAdmin";

  const [group, setGroup] = useState(null);
  const [canAccess, setCanAccess] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [joiningGroup, setJoiningGroup] = useState(false);
  const [accessError, setAccessError] = useState("");

  const [text, setText] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);

  const [meetingPoints, setMeetingPoints] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingMap, setLoadingMap] = useState(false);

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
    let cancelled = false;

    async function checkAndLoad() {
      setCheckingAccess(true);
      setAccessError("");
      setLoadingHistory(true);
      setMessages([]);
      setCanAccess(false);

      try {
        const res = await groupService.getGroupDetails(groupId);
        if (cancelled) return;
        const nextGroup = res.group || null;
        setGroup(nextGroup);

        const memberFlag = Boolean(nextGroup?.isJoined);
        const allowed = isSuperAdmin || memberFlag;

        if (allowed) {
          setCanAccess(true);
          const hist = await messageService.history(groupId);
          if (cancelled) return;
          setMessages(hist.messages || []);
          return;
        }

        // Try history; if backend allows, treat as joined.
        try {
          const hist = await messageService.history(groupId);
          if (cancelled) return;
          setCanAccess(true);
          setMessages(hist.messages || []);
        } catch (e) {
          const status = e?.response?.status;
          if (status === 403) {
            setCanAccess(false);
            setAccessError("");
          } else {
            setCanAccess(false);
            setAccessError("Failed to load chat.");
          }
        }
      } catch {
        if (cancelled) return;
        setCanAccess(false);
        setAccessError("Failed to load chat.");
      } finally {
        if (!cancelled) {
          setCheckingAccess(false);
          setLoadingHistory(false);
        }
      }
    }

    checkAndLoad();
    return () => {
      cancelled = true;
    };
  }, [groupId, isSuperAdmin]);

  const myCoords = useMemo(() => {
    const c = user?.location?.coordinates;
    if (!Array.isArray(c) || c.length !== 2) return null;
    const lon = Number(c[0]);
    const lat = Number(c[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  }, [user?.location?.coordinates]);

  const groupCoords = useMemo(() => {
    const c = group?.location?.coordinates;
    if (!Array.isArray(c) || c.length !== 2) return null;
    const lon = Number(c[0]);
    const lat = Number(c[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  }, [group?.location?.coordinates]);

  useEffect(() => {
    let cancelled = false;

    async function loadMapData() {
      if (!groupId) return;
      if (!canAccess && !isSuperAdmin) return;
      if (!myCoords || !groupCoords) return;

      setLoadingMap(true);
      try {
        const [mpRes, r] = await Promise.all([
          groupService.getMeetingPoints(groupId).catch(() => ({ meetingPoints: [] })),
          getOsrmRoute({
            profile: "driving",
            from: { lat: myCoords.lat, lon: myCoords.lon },
            to: { lat: groupCoords.lat, lon: groupCoords.lon },
          }),
        ]);

        if (cancelled) return;
        setMeetingPoints(mpRes.meetingPoints || []);
        setRouteInfo({
          distanceMeters: r.distanceMeters,
          durationSeconds: r.durationSeconds,
          latLngs: r.latLngs,
        });
      } catch {
        if (cancelled) return;
        setMeetingPoints([]);
        setRouteInfo(null);
      } finally {
        if (!cancelled) setLoadingMap(false);
      }
    }

    loadMapData();
    return () => {
      cancelled = true;
    };
  }, [groupId, canAccess, isSuperAdmin, myCoords, groupCoords]);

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
    if (!canAccess) return;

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
  }, [groupId, canAccess, joinGroupRoom, leaveGroupRoom, onGroupMessage, onMessageUpdated]);

  async function joinThisGroup() {
    if (joiningGroup) return;
    setJoiningGroup(true);
    setAccessError("");
    try {
      await groupService.joinGroup(groupId);
      setGroup((prev) => (prev ? { ...prev, isJoined: true } : prev));
      setCanAccess(true);
      setLoadingHistory(true);
      const hist = await messageService.history(groupId);
      setMessages(hist.messages || []);
    } catch {
      setAccessError("Join failed.");
      setCanAccess(false);
    } finally {
      setLoadingHistory(false);
      setJoiningGroup(false);
      setCheckingAccess(false);
    }
  }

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
    if (!canAccess) return;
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
    <div className="h-[100dvh] w-full px-4 py-4">
      <div className="mx-auto max-w-7xl h-full grid gap-4 lg:grid-cols-[1fr,1.2fr]">
        {/* LEFT: MAP */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 flex flex-col min-h-[280px]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">Map</div>
              {loadingMap ? (
                <div className="text-xs text-slate-600">Loading route…</div>
              ) : routeInfo ? (
                <div className="text-xs text-slate-600">
                  {formatDistance(routeInfo.distanceMeters)} · {formatDuration(routeInfo.durationSeconds)}
                </div>
              ) : (
                <div className="text-xs text-slate-600">Route unavailable</div>
              )}
            </div>

            <Link
              to={`/groups/${groupId}`}
              className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100 text-sm"
            >
              Details
            </Link>
          </div>

          <div className="mt-3 flex-1">
            <MapView
              className="h-full"
              groups={group ? [group] : []}
              myLocation={user?.location}
              routes={routeInfo?.latLngs ? [{ id: "me-to-group", latLngs: routeInfo.latLngs }] : []}
              meetingPoints={meetingPoints}
            />
          </div>
        </div>

        {/* RIGHT: CHAT */}
        <div className="h-full flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{group?.name ? `${group.name} · Chat` : "Group Chat"}</h2>
              <div className={`mt-1 text-sm ${connected ? "text-emerald-600" : "text-slate-500"}`}>
                {connected ? "Connected" : "Connecting..."}
              </div>
            </div>
          </div>

      {accessError ? (
        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          {accessError}
        </div>
      ) : null}

      {!checkingAccess && !canAccess && !isSuperAdmin ? (
        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/60 dark:bg-red-950/40">
          <div className="text-red-800 font-semibold dark:text-red-200">Join required</div>
          <div className="mt-1 text-sm text-red-700 dark:text-red-200/90">You must join this group to view its chat.</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={joinThisGroup}
              disabled={joiningGroup}
              className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {joiningGroup ? "Joining..." : "Join group"}
            </button>
            <Link
              to={`/groups/${groupId}/feed`}
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100 text-sm"
            >
              View feed (locked)
            </Link>
          </div>
        </div>
      ) : null}

      <div
        ref={scrollRef}
        onScroll={updateStickiness}
        className="mt-3 flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3"
      >
        {!canAccess && !isSuperAdmin ? null : loadingHistory ? (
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

      {canAccess || isSuperAdmin ? (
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
      ) : null}
        </div>
      </div>
    </div>
  );
}
