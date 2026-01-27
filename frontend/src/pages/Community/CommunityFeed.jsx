import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { communityService } from "../../services/community.service";
import { postService } from "../../services/post.service";

const CATEGORY_LABELS = {
	sports: "Sports",
	fitness: "Fitness",
	social: "Social Causes",
};

export default function CommunityFeed() {
	const { category } = useParams();
	const categoryKey = String(category || "").toLowerCase();
	const label = CATEGORY_LABELS[categoryKey] || "Community";

	const [community, setCommunity] = useState(null);
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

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
				const c = await communityService.getByCategory(categoryKey);
				if (cancelled) return;
				setCommunity(c);

				const feed = await postService.getCommunityFeed(c.id);
				if (cancelled) return;
				setPosts(feed?.posts || []);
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

				{error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">{error}</div>}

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
							<div key={p._id || p.id} className="rounded-2xl border border-slate-200 p-4">
								<div className="text-slate-900 font-semibold">{p.caption || "Post"}</div>
								{p.mediaUrl && (
									<img
										src={p.mediaUrl}
										alt="Post media"
										className="mt-3 w-full max-h-[420px] object-cover rounded-xl border border-slate-200"
									/>
								)}
								<div className="mt-2 text-xs text-slate-500">Likes: {p.likeCount ?? 0}</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
