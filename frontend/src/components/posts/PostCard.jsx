import React, { useEffect, useMemo, useState } from "react";
import { postService } from "../../services/post.service";
import CommentBox from "./CommentBox";

export default function PostCard({ post, canInteract = true }) {
	const postId = post?._id || post?.id;

	const [likesCount, setLikesCount] = useState(() => post?.likesCount ?? 0);
	const [liking, setLiking] = useState(false);
	const [commentsOpen, setCommentsOpen] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		setLikesCount(post?.likesCount ?? 0);
	}, [post?.likesCount]);

	const mediaIsVideo = useMemo(() => {
		const type = String(post?.mediaType || "").toLowerCase();
		if (type) return type === "video";
		return typeof post?.mediaUrl === "string" ? /\.(mp4|webm|ogg)(\?|$)/i.test(post.mediaUrl) : false;
	}, [post?.mediaType, post?.mediaUrl]);

	async function refreshLikes() {
		if (!postId) return;
		try {
			const res = await postService.getLikeCount(postId);
			if (typeof res?.likesCount === "number") setLikesCount(res.likesCount);
		} catch {
			// ignore
		}
	}

	async function toggleLike() {
		if (!canInteract) {
			setError("Join to like posts.");
			return;
		}
		if (!postId) return;

		setLiking(true);
		setError("");
		try {
			const res = await postService.likePost(postId);
			if (typeof res?.likesCount === "number") {
				setLikesCount(res.likesCount);
			} else {
				await refreshLikes();
			}
		} catch {
			setError("Failed to like post.");
		} finally {
			setLiking(false);
		}
	}

	return (
		<div className="rounded-2xl border border-slate-200 p-4 max-w-3xl mx-auto">
			<div className="text-slate-900 font-semibold">{post?.caption || "Post"}</div>

			{post?.mediaUrl && (
				<div className="mt-3">
					{mediaIsVideo ? (
						<video
							src={post.mediaUrl}
							controls
							className="w-full max-h-[320px] object-cover rounded-xl border border-slate-200"
						/>
					) : (
						<img
							src={post.mediaUrl}
							alt="Post media"
							className="w-full max-h-[320px] object-cover rounded-xl border border-slate-200"
						/>
					)}
				</div>
			)}

			{error && <div className="mt-2 text-sm text-red-700">{error}</div>}

			<div className="mt-3 flex flex-wrap items-center gap-2">
				<button
					type="button"
					onClick={toggleLike}
					disabled={liking}
					className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
				>
					{liking ? "Liking..." : "Like"}
				</button>

				<button
					type="button"
					onClick={refreshLikes}
					className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50"
				>
					Refresh likes
				</button>

				<button
					type="button"
					onClick={() => setCommentsOpen((v) => !v)}
					className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50"
				>
					{commentsOpen ? "Hide comments" : "Comments"}
				</button>

				<div className="text-xs text-slate-500">Likes: {likesCount}</div>
			</div>

			{commentsOpen && <CommentBox postId={postId} disabled={!canInteract} />}
		</div>
	);
}
