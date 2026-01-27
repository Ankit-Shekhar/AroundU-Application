import React, { useCallback, useEffect, useState } from "react";
import { postService } from "../../services/post.service";
import { useOnScreen } from "../../hooks/useOnScreen";

export default function CommentBox({ postId, disabled = false }) {
	const { ref: boxRef, isVisible } = useOnScreen({ threshold: 0.2 });
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [comments, setComments] = useState([]);
	const [text, setText] = useState("");

	const load = useCallback(async () => {
		if (!postId) return;
		setLoading(true);
		setError("");
		try {
			const res = await postService.listComments(postId);
			if (Array.isArray(res)) {
				setComments(res);
			} else {
				setComments(res?.comments || []);
			}
		} catch {
			setError("Failed to load comments.");
			setComments([]);
		} finally {
			setLoading(false);
		}
	}, [postId]);

	useEffect(() => {
		load();
	}, [load]);

	useEffect(() => {
		if (!postId) return;
		if (!isVisible) return;

		const id = setInterval(() => {
			load();
		}, 30_000);
		return () => clearInterval(id);
	}, [postId, isVisible, load]);

	async function submit(e) {
		e?.preventDefault?.();
		if (!postId) return;
		const value = text.trim();
		if (!value) return;

		setError("");
		try {
			await postService.comment(postId, { text: value });
			setText("");
			await load();
		} catch {
			setError("Failed to add comment.");
		}
	}

	return (
		<div ref={boxRef} className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
			<div className="flex items-center justify-between gap-3">
				<div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						strokeLinejoin="round"
						className="h-4 w-4"
						aria-hidden="true"
					>
						<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
					</svg>
					<span>Comments</span>
				</div>
			</div>

			{error && <div className="mt-2 text-sm text-red-700">{error}</div>}

			<div className="mt-2 space-y-2">
				{loading ? (
					<div className="text-sm text-slate-600">Loading…</div>
				) : comments.length === 0 ? (
					<div className="text-sm text-slate-600">No comments yet.</div>
				) : (
					comments.map((c) => (
						<div key={c._id || c.id} className="text-sm text-slate-800">
							<span className="font-semibold">{c?.userId?.name || "Member"}:</span> {c.text}
						</div>
					))
				)}
			</div>

			<form onSubmit={submit} className="mt-3 flex gap-2">
				<input
					value={text}
					onChange={(e) => setText(e.target.value)}
					placeholder={disabled ? "Join to comment" : "Write a comment..."}
					disabled={disabled}
					className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
				/>
				<button
					type="submit"
					disabled={disabled || !text.trim()}
					className="px-4 py-2 rounded-full bg-slate-900 text-white disabled:opacity-50"
				>
					Send
				</button>
			</form>
		</div>
	);
}
