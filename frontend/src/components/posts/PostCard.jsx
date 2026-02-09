import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { postService } from "../../services/post.service";
import CommentBox from "./CommentBox";
import { useOnScreen } from "../../hooks/useOnScreen";

export default function PostCard({ post, canInteract = true, currentUserId, currentUserRole, onRemove }) {
	const postId = post?._id || post?.id;
	const { ref: cardRef, isVisible } = useOnScreen({ threshold: 0.2 });

	const [likesCount, setLikesCount] = useState(() => post?.likesCount ?? 0);
	const [isLikedByMe, setIsLikedByMe] = useState(() => Boolean(post?.isLikedByMe));
	const [liking, setLiking] = useState(false);
	const [commentsOpen, setCommentsOpen] = useState(false);
	const [error, setError] = useState("");
	const [likePop, setLikePop] = useState(false);
	const [menu, setMenu] = useState({ open: false, x: 0, y: 0 });
	const [deleting, setDeleting] = useState(false);
	const [showHint, setShowHint] = useState(false);
	const hintTimerRef = useRef(null);
	const menuRef = useRef(null);
	const HINT_KEY = "aroundu:rightClickHintShown";

	useEffect(() => {
		setLikesCount(post?.likesCount ?? 0);
		setIsLikedByMe(Boolean(post?.isLikedByMe));
	}, [post?.likesCount, post?.isLikedByMe]);

	const isOwner = useMemo(() => {
		const uid = currentUserId ? String(currentUserId) : "";
		const postUser = post?.userId;
		const postUid = postUser && typeof postUser === "object" ? postUser?._id || postUser?.id : postUser;
		return uid && postUid && String(postUid) === uid;
	}, [currentUserId, post?.userId]);

	const isSuperAdmin = useMemo(() => {
		return String(currentUserRole || "").toLowerCase() === "superadmin";
	}, [currentUserRole]);

	const canModerate = isOwner || isSuperAdmin;

	const canDeleteForEveryone = useMemo(() => {
		if (!canModerate) return false;
		return !post?.isDeletedForEveryone;
	}, [canModerate, post?.isDeletedForEveryone]);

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

	async function handleDeleteForMe() {
		if (!isOwner) return;
		if (!postId) return;
		if (deleting) return;

		const ok = window.confirm("Delete this post for you?");
		if (!ok) return;

		setDeleting(true);
		setError("");
		try {
			await postService.deleteForMe(postId);
			onRemove?.(postId);
		} catch {
			setError("Failed to delete post.");
		} finally {
			setDeleting(false);
			setMenu({ open: false, x: 0, y: 0 });
		}
	}

	async function handleDeleteForEveryone() {
		if (!canDeleteForEveryone) return;
		if (!postId) return;
		if (deleting) return;

		const ok = window.confirm(
			isSuperAdmin
				? "Delete this post for everyone? (super admin)"
				: "Delete this post for everyone?"
		);
		if (!ok) return;

		setDeleting(true);
		setError("");
		try {
			await postService.deleteForEveryone(postId);
			onRemove?.(postId);
		} catch {
			setError("Failed to delete post for everyone.");
		} finally {
			setDeleting(false);
			setMenu({ open: false, x: 0, y: 0 });
		}
	}

	function onRightClick(e) {
		if (!canModerate) return;
		e.preventDefault();
		if (deleting) return;
		setMenu({ open: true, x: e.clientX, y: e.clientY });
	}

	function onHoverStart() {
		if (!canModerate) return;
		if (menu.open) return;
		try {
			if (window.sessionStorage?.getItem(HINT_KEY) === "1") return;
			window.sessionStorage?.setItem(HINT_KEY, "1");
		} catch {
			// ignore
		}
		if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
		setShowHint(true);
		hintTimerRef.current = setTimeout(() => {
			setShowHint(false);
			hintTimerRef.current = null;
		}, 2000);
	}

	function onHoverEnd() {
		if (hintTimerRef.current) {
			clearTimeout(hintTimerRef.current);
			hintTimerRef.current = null;
		}
		setShowHint(false);
	}

	useEffect(() => {
		if (!menu.open) return;
		const close = () => setMenu({ open: false, x: 0, y: 0 });
		const onPointerDown = (e) => {
			const el = menuRef.current;
			if (!el) return close();
			if (el.contains(e.target)) return;
			close();
		};
		const onKeyDown = (e) => {
			if (e.key === "Escape") close();
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("scroll", close, true);
		window.addEventListener("resize", close);
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("scroll", close, true);
			window.removeEventListener("resize", close);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [menu.open]);

	useEffect(() => {
		if (!menu.open) return;
		setShowHint(false);
	}, [menu.open]);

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
		<div
			ref={cardRef}
			className="rounded-2xl border border-slate-200 bg-white p-4 max-w-md mx-auto relative shadow-sm"
			onContextMenu={onRightClick}
			onMouseEnter={onHoverStart}
			onMouseLeave={onHoverEnd}
		>
			{canModerate && showHint && !menu.open ? (
				<div className="pointer-events-none absolute top-2 right-3 text-[10px] text-slate-500">
					Right-click for options
				</div>
			) : null}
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
						(isLikedByMe ? "text-emerald-700 border-emerald-300 bg-emerald-50" : "text-slate-700")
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

			{canModerate && menu.open ? (
				<div
					role="menu"
					ref={menuRef}
					className="fixed z-50 w-44 rounded-xl border border-slate-200 bg-white shadow-lg p-1"
					style={{ left: menu.x, top: menu.y }}
					onContextMenu={(e) => e.preventDefault()}
				>
					{isOwner ? (
						<button
							type="button"
							onClick={handleDeleteForMe}
							disabled={deleting}
							className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 disabled:opacity-60"
						>
							Delete for me
						</button>
					) : null}
					<button
						type="button"
						onClick={handleDeleteForEveryone}
						disabled={deleting || !canDeleteForEveryone}
						className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 disabled:opacity-60"
						title={!canDeleteForEveryone ? "Not available" : ""}
					>
						Delete for everyone
					</button>
				</div>
			) : null}
		</div>
	);
}
