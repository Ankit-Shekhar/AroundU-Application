import React, { useCallback, useEffect, useState } from "react";
import { postService } from "../../services/post.service";

export default function CommentBox({ postId, disabled = false }) {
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
		<div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
			<div className="flex items-center justify-between gap-3">
				<div className="text-sm font-semibold text-slate-900">Comments</div>
				<button
					type="button"
					onClick={load}
					className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-white"
				>
					Refresh
				</button>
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
