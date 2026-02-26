import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { communityService } from "../../services/community.service";
import { postService } from "../../services/post.service";
import { useSocket } from "../../hooks/useSocket";
import { useAuth } from "../../hooks/useAuth";
import { useChatActivity } from "../../contexts/ChatActivityContext";
import PostCard from "../../components/posts/PostCard";
import FilePickerButton from "../../components/common/FilePickerButton";

const CATEGORY_LABELS = {
	sports: "Sports",
	fitness: "Fitness",
	social: "Social Causes",
};

export default function CommunityFeed() {
	const { category } = useParams();
	const categoryKey = String(category || "").toLowerCase();
	const label = CATEGORY_LABELS[categoryKey] || "Community";

	const { joinCommunityRoom, leaveCommunityRoom, onPostDeleted } = useSocket();
	const { user } = useAuth();
	const currentUserId = user?._id || user?.id || null;
	const currentUserRole = user?.role || null;
	const { registerActiveRoom, clearActiveRoom } = useChatActivity();

	const [community, setCommunity] = useState(null);
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [isMember, setIsMember] = useState(false);

	const [caption, setCaption] = useState("");
	const [mediaFile, setMediaFile] = useState(null);
	const [uploading, setUploading] = useState(false);

	function removePostById(postId) {
		if (!postId) return;
		setPosts((prev) => prev.filter((p) => (p?._id || p?.id) !== postId));
	}


	const canLoad = useMemo(() => ["sports", "fitness", "social"].includes(categoryKey), [categoryKey]);

	useEffect(() => {
		let cancelled = false;
		async function load() {
			if (!canLoad) {
				setCommunity(null);
				setPosts([]);
				setLoading(false);
				setError("Invalid community category.");
				return;
			}

			setLoading(true);
			setError("");
			try {
				const [c, myComms] = await Promise.all([
					communityService.getByCategory(categoryKey),
					communityService.getMyCommunities().catch(() => []),
				]);
				if (cancelled) return;

				setCommunity(c);
				const member = Array.isArray(myComms)
					? myComms.some((x) => String(x?.category || "").toLowerCase() === categoryKey)
					: false;
				setIsMember(member);

				const feed = await postService.getCommunityFeed(c.id);
				if (cancelled) return;
				setPosts(Array.isArray(feed) ? feed : []);
			} catch {
				if (cancelled) return;
				setError("Failed to load community feed.");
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
		const offDeleted = onPostDeleted?.((payload) => {
			const roomId = payload?.roomId;
			if (roomId && String(roomId) !== String(communityId)) return;
			const deletedId = payload?.postId;
			if (!deletedId) return;
			removePostById(String(deletedId));
		});

		return () => {
			offDeleted?.();
			leaveCommunityRoom(communityId);
		};
	}, [community?.id, joinCommunityRoom, leaveCommunityRoom, onPostDeleted]);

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

	async function joinThisCommunity() {
		setError("");
		try {
			await communityService.join(categoryKey);
			setIsMember(true);
		} catch {
			setError("Failed to join community.");
		}
	}

	async function leaveThisCommunity() {
		setError("");
		try {
			await communityService.leave(categoryKey);
			setIsMember(false);
		} catch {
			setError("Failed to leave community.");
		}
	}

	async function refreshFeed() {
		if (!community?.id) return;
		try {
			const feed = await postService.getCommunityFeed(community.id);
			setPosts(Array.isArray(feed) ? feed : []);
		} catch {
			setError("Failed to refresh feed.");
		}
	}

	async function submitPost(e) {
		e?.preventDefault?.();
		if (!community?.id) return;
		if (!isMember) {
			setError("Join this community to create posts.");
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
			form.append("communityId", community.id);
			if (caption.trim()) form.append("caption", caption.trim());
			form.append("media", mediaFile);

			await postService.createCommunityPost(form);
			setCaption("");
			setMediaFile(null);
			await refreshFeed();
		} catch {
			setError("Failed to create post.");
		} finally {
			setUploading(false);
		}
	}


	return (
		<div className="max-w-5xl mx-auto p-4">
			<div className="bg-white shadow rounded-3xl p-6 md:p-8 space-y-6">
				<div className="flex items-start justify-between gap-4">
					<div>
						<p className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700">
							{label} community
						</p>
						<h2 className="mt-2 text-2xl font-bold text-slate-900">{community?.name || label}</h2>
						<p className="mt-1 text-slate-600 text-sm">{community?.description || "Community feed and updates."}</p>
					</div>
					<Link
						to="/groups"
						className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
					>
						Back
					</Link>
				</div>

				<div className="flex flex-wrap gap-3">
					<Link
						to={`/communities/${categoryKey}/chat`}
						className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
					>
						Open chat
					</Link>

					{isMember ? (
						<button
							type="button"
							onClick={leaveThisCommunity}
							className="px-4 py-2 rounded-full border border-red-300 text-red-700 hover:bg-red-50"
						>
							Leave community
						</button>
					) : (
						<button
							type="button"
							onClick={joinThisCommunity}
							className="px-4 py-2 rounded-full border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
						>
							Join community
						</button>
					)}

					<button
						type="button"
						onClick={refreshFeed}
						className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
					>
						Refresh
					</button>
				</div>

				{error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">{error}</div>}

				{/* Create post */}
				<form onSubmit={submitPost} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
					<div className="flex flex-col gap-3">
						<div className="text-sm font-semibold text-slate-900">Create a post</div>
						<input
							value={caption}
							onChange={(e) => setCaption(e.target.value)}
							className="w-full rounded-lg border border-slate-300 px-3 py-2"
							placeholder="Caption (optional)"
							disabled={!isMember || uploading}
						/>
						<FilePickerButton
							accept="image/*,video/*"
							disabled={!isMember || uploading}
							onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
							className="self-start"
						/>
						<button
							type="submit"
							disabled={!isMember || uploading}
							className="self-start bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700 disabled:opacity-50"
						>
							{uploading ? "Posting..." : "Post"}
						</button>
						{!isMember && (
							<div className="text-xs text-slate-600">Join the community to post, like, and comment.</div>
						)}
					</div>
				</form>

				{loading ? (
					<p className="text-gray-500">Loading feed…</p>
				) : posts.length === 0 ? (
					<div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
						<p className="text-slate-700 font-medium">No posts yet</p>
						<p className="text-slate-600 text-sm mt-1">
							Once someone posts in this community, it will show up here.
						</p>
					</div>
				) : (
					<div className="space-y-3">
						{posts.map((p) => (
							<PostCard
								key={p._id || p.id}
								post={p}
								canInteract={isMember}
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
