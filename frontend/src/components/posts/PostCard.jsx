import React, { useCallback, useEffect, useMemo, useState } from "react";
import { postService } from "../../services/post.service";
import CommentBox from "./CommentBox";
import { useOnScreen } from "../../hooks/useOnScreen";

export default function PostCard({ post, canInteract = true }) {
	const postId = post?._id || post?.id;
	const { ref: cardRef, isVisible } = useOnScreen({ threshold: 0.2 });

	const [likesCount, setLikesCount] = useState(() => post?.likesCount ?? 0);
	const [isLikedByMe, setIsLikedByMe] = useState(() => Boolean(post?.isLikedByMe));
	const [liking, setLiking] = useState(false);
	const [commentsOpen, setCommentsOpen] = useState(false);
	const [error, setError] = useState("");
	const [likePop, setLikePop] = useState(false);

	useEffect(() => {
		setLikesCount(post?.likesCount ?? 0);
		setIsLikedByMe(Boolean(post?.isLikedByMe));
	}, [post?.likesCount, post?.isLikedByMe]);

	const mediaIsVideo = useMemo(() => {
		const type = String(post?.mediaType || "").toLowerCase();
		if (type) return type === "video";
		return typeof post?.mediaUrl === "string" ? /\.(mp4|webm|ogg)(\?|$)/i.test(post.mediaUrl) : false;
	}, [post?.mediaType, post?.mediaUrl]);

	const refreshLikes = useCallback(async () => {
		if (!postId) return;
		try {
			const res = await postService.getLikeCount(postId);
			if (typeof res?.likesCount === "number") setLikesCount(res.likesCount);
		} catch {
			// ignore
		}
	}, [postId]);

	useEffect(() => {
		if (!postId) return;
		if (!isVisible) return;

		refreshLikes();
		const id = setInterval(() => {
			refreshLikes();
		}, 30_000);
		return () => clearInterval(id);
	}, [postId, isVisible, refreshLikes]);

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
			setLikePop(true);
			setTimeout(() => setLikePop(false), 250);

			if (typeof res?.likesCount === "number") {
				setLikesCount(res.likesCount);
			}
			if (typeof res?.isLikedByMe === "boolean") {
				setIsLikedByMe(res.isLikedByMe);
			}
			if (typeof res?.likesCount !== "number") {
				await refreshLikes();
			}
		} catch {
			setError("Failed to like post.");
		} finally {
			setLiking(false);
		}
	}

	function ThumbsUpIcon({ filled = false, className = "" }) {
		return (
			<svg
				viewBox="0 0 24 24"
				fill={filled ? "currentColor" : "none"}
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
				className={className}
				aria-hidden="true"
			>
				<path d="M7 11v10H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h3z" />
				<path d="M7 11l5-8a2 2 0 0 1 2 2v6h5a2 2 0 0 1 2 2l-1 6a2 2 0 0 1-2 2H7" />
			</svg>
		);
	}

	function CommentIcon({ className = "" }) {
		return (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
				className={className}
				aria-hidden="true"
			>
				<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
			</svg>
		);
	}

	return (
		<div ref={cardRef} className="rounded-2xl border border-slate-200 p-4 max-w-md mx-auto">
			<div className="text-slate-900 font-semibold">{post?.caption || "Post"}</div>

			{post?.mediaUrl && (
				<div className="mt-3 flex justify-center">
					{mediaIsVideo ? (
						<video
							src={post.mediaUrl}
							controls
							className="w-full max-w-[320px] max-h-[320px] object-contain rounded-xl border border-slate-200 bg-slate-50"
						/>
					) : (
						<img
							src={post.mediaUrl}
							alt="Post media"
							className="w-full max-w-[320px] max-h-[320px] object-contain rounded-xl border border-slate-200 bg-slate-50"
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
					aria-label={isLikedByMe ? "Unlike" : "Like"}
					className={
						"inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-300 hover:bg-slate-50 disabled:opacity-50 " +
						(isLikedByMe ? "text-red-600" : "text-slate-700")
					}
				>
					<span className={likePop ? "like-pop inline-flex" : "inline-flex"}>
						<ThumbsUpIcon filled={isLikedByMe} className="h-4 w-4" />
					</span>
					<span className="text-sm">{liking ? "..." : "Like"}</span>
				</button>

				<button
					type="button"
					onClick={() => setCommentsOpen((v) => !v)}
					className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50"
				>
					<span className="inline-flex items-center gap-2">
						<CommentIcon className="h-4 w-4" />
						<span className="text-sm">{commentsOpen ? "Hide comments" : "Comments"}</span>
					</span>
				</button>

				<div className="text-xs text-slate-500">Likes: {likesCount}</div>
			</div>

			{commentsOpen && <CommentBox postId={postId} disabled={!canInteract} />}
		</div>
	);
}
