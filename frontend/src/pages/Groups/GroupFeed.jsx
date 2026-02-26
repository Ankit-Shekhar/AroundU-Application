import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { postService } from "../../services/post.service";
import { useSocket } from "../../hooks/useSocket";
import { useAuth } from "../../hooks/useAuth";
import { useChatActivity } from "../../contexts/ChatActivityContext";
import PostCard from "../../components/posts/PostCard";
import FilePickerButton from "../../components/common/FilePickerButton";

export default function GroupFeed() {
  const { groupId } = useParams();

  const { joinGroupRoom, leaveGroupRoom, onPostDeleted } = useSocket();
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id || null;
  const currentUserRole = user?.role || null;
  const isSuperAdmin = String(currentUserRole || "") === "superAdmin";

  const { registerActiveRoom, clearActiveRoom } = useChatActivity();

  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [canAccess, setCanAccess] = useState(false);
  const [joiningGroup, setJoiningGroup] = useState(false);

  const [caption, setCaption] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const canSubmit = useMemo(() => !!mediaFile && !uploading, [mediaFile, uploading]);

  function removePostById(postId) {
    if (!postId) return;
    setPosts((prev) => prev.filter((p) => (p?._id || p?.id) !== postId));
  }

  useEffect(() => {
    if (!canAccess) return;

    joinGroupRoom(groupId);
    const offDeleted = onPostDeleted?.((payload) => {
      const roomId = payload?.roomId;
      if (roomId && String(roomId) !== String(groupId)) return;
      const deletedId = payload?.postId;
      if (!deletedId) return;
      removePostById(String(deletedId));
    });

    return () => {
      offDeleted?.();
      leaveGroupRoom(groupId);
    };
  }, [groupId, canAccess, joinGroupRoom, leaveGroupRoom, onPostDeleted]);

  useEffect(() => {
    if (!canAccess || !groupId) {
      clearActiveRoom();
      return;
    }
    registerActiveRoom({ roomType: "group", roomId: groupId });
    return () => {
      clearActiveRoom();
    };
  }, [canAccess, groupId, registerActiveRoom, clearActiveRoom]);

  async function refreshFeed() {
    setError("");
    try {
      const feed = await postService.getFeed(groupId);
      setPosts(Array.isArray(feed) ? feed : []);
    } catch {
      setError("Failed to load group feed.");
      setPosts([]);
    }
  }

  async function joinThisGroup() {
    if (joiningGroup) return;
    setJoiningGroup(true);
    setError("");
    try {
      await groupService.joinGroup(groupId);
      setGroup((prev) => (prev ? { ...prev, isJoined: true } : prev));
      setCanAccess(true);
      await refreshFeed();
    } catch {
      setError("Join failed.");
    } finally {
      setJoiningGroup(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await groupService.getGroupDetails(groupId);
        if (cancelled) return;
        const nextGroup = res.group || null;
        setGroup(nextGroup);

        const memberFlag = Boolean(nextGroup?.isJoined);
        const allowedByRole = isSuperAdmin;
        const allowed = allowedByRole || memberFlag;

        if (allowed) {
          setCanAccess(true);
          const feed = await postService.getFeed(groupId);
          if (cancelled) return;
          setPosts(Array.isArray(feed) ? feed : []);
          return;
        }

        // Membership might be unknown if my-groups call failed.
        // Try fetching feed; if backend allows, treat as joined.
        try {
          const feed = await postService.getFeed(groupId);
          if (cancelled) return;
          setCanAccess(true);
          setPosts(Array.isArray(feed) ? feed : []);
        } catch (e) {
          const status = e?.response?.status;
          if (status === 403) {
            setCanAccess(false);
            setPosts([]);
            setError("");
          } else {
            setCanAccess(false);
            setPosts([]);
            setError("Failed to load group feed.");
          }
        }
      } catch {
        if (cancelled) return;
        setError("Failed to load group feed.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [groupId, isSuperAdmin]);

  async function submitPost(e) {
    e?.preventDefault?.();
    if (!canAccess) {
      setError("Join this group to post.");
      return;
    }
    if (!mediaFile) {
      setError("Please select an image or video.");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("groupId", groupId);
      if (caption.trim()) form.append("caption", caption.trim());
      form.append("media", mediaFile);

      await postService.createPost(form);

      setCaption("");
      setMediaFile(null);
      await refreshFeed();
    } catch {
      setError("Failed to create post.");
    } finally {
      setUploading(false);
    }
  }

  function onCaptionKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (canSubmit) submitPost(e);
    }
  }

  function onFileKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (canSubmit) submitPost(e);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="bg-white shadow-sm border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 border border-emerald-200">
              Group feed
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">{group?.name || "Group"}</h2>
            <p className="mt-1 text-slate-600 text-sm">Posts shared in this group.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/groups/${groupId}/chat`}
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
            >
              Chat
            </Link>
            <Link
              to={`/groups/${groupId}`}
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
            >
              Details
            </Link>
          </div>
        </div>

        {error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">{error}</div>}

        {!loading && !canAccess && !isSuperAdmin ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="text-slate-900 font-semibold">Join required</div>
            <div className="mt-1 text-sm text-slate-700">
              You must join this group to view its feed.
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={joinThisGroup}
                disabled={joiningGroup}
                className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {joiningGroup ? "Joining..." : "Join group"}
              </button>
              <Link
                to={`/groups/${groupId}`}
                className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
              >
                View details
              </Link>
            </div>
          </div>
        ) : null}

        {canAccess || isSuperAdmin ? (
          <form onSubmit={submitPost} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-sm font-semibold text-slate-900">Create a post</div>
          <div className="mt-3 flex flex-col gap-3">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              onKeyDown={onCaptionKeyDown}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Caption (optional) — press Enter to post"
              disabled={uploading}
            />
            <FilePickerButton
              accept="image/*,video/*"
              disabled={uploading}
              onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
              onKeyDown={onFileKeyDown}
              className="self-start"
            />
            {mediaFile && (
              <div className="text-xs text-slate-600">Selected: {mediaFile.name} (press Enter to post)</div>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!canSubmit}
                className="bg-emerald-600 text-white px-4 py-2 rounded-full hover:bg-emerald-700 disabled:opacity-50"
              >
                {uploading ? "Posting..." : "Post"}
              </button>
              <button
                type="button"
                onClick={refreshFeed}
                className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
              >
                Refresh
              </button>
            </div>
          </div>
          </form>
        ) : null}

        {loading ? (
          <p className="text-gray-500">Loading feed…</p>
        ) : !canAccess && !isSuperAdmin ? null : posts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-slate-700 font-medium">No posts yet</p>
            <p className="text-slate-600 text-sm mt-1">Be the first to post something.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((p) => (
              <PostCard
                key={p._id || p.id}
                post={p}
                canInteract
                currentUserId={currentUserId}
                currentUserRole={currentUserRole}
                onRemove={removePostById}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
