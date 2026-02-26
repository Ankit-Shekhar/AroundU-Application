import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { communityService } from "../../services/community.service";
import { useChatActivity } from "../../contexts/ChatActivityContext";

const COMMUNITY_CATEGORIES = [
  { key: "sports", label: "Sports" },
  { key: "fitness", label: "Fitness" },
  { key: "social", label: "Social Causes" },
];

export default function MyCommunities() {
  const [communities, setCommunities] = useState([]);
  const [myKeys, setMyKeys] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { getUnreadCount } = useChatActivity();

  const byCategory = useMemo(() => {
    const map = new Map();
    for (const c of communities) {
      map.set(String(c?.category || "").toLowerCase(), c);
    }
    return map;
  }, [communities]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [sports, fitness, social, mine] = await Promise.all([
        communityService.getByCategory("sports"),
        communityService.getByCategory("fitness"),
        communityService.getByCategory("social"),
        communityService.getMyCommunities().catch(() => []),
      ]);

      setCommunities([sports, fitness, social].filter(Boolean));
      setMyKeys(new Set((mine || []).map((c) => String(c?.category || "").toLowerCase())));
    } catch {
      setError("Failed to load communities.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(category) {
    const key = String(category || "").toLowerCase();
    setError("");

    const next = new Set(myKeys);
    try {
      if (next.has(key)) {
        await communityService.leave(key);
        next.delete(key);
      } else {
        await communityService.join(key);
        next.add(key);
      }
      setMyKeys(next);
    } catch {
      setError("Failed to update community membership.");
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="bg-white shadow rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Communities</h2>
            <p className="text-slate-600 mt-1">Join or open a community feed and chat.</p>
          </div>
          <Link
            to="/dashboard"
            className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
          >
            Back
          </Link>
        </div>

        {error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">{error}</div>}

        {loading ? (
          <p className="text-gray-500">Loading communities…</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {COMMUNITY_CATEGORIES.map((c) => {
              const comm = byCategory.get(c.key);
              const joined = myKeys.has(c.key);
              const communityRoomId = comm?.id || comm?._id || c.key;
              const unreadCount = getUnreadCount("community", communityRoomId);

              return (
                <div key={c.key} className="relative rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-sm font-semibold text-slate-500">{c.label}</div>
                  <div className="mt-1 text-lg font-bold text-slate-900">{comm?.name || c.label}</div>
                  <div className="mt-2 text-sm text-slate-600">{comm?.description || ""}</div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/communities/${c.key}`}
                      className="px-3 py-1 rounded-full border border-gray-300 text-gray-700 hover:bg-white"
                    >
                      Feed
                    </Link>
                    <Link
                      to={`/communities/${c.key}/chat`}
                      className="px-3 py-1 rounded-full border border-gray-300 text-gray-700 hover:bg-white"
                    >
                      <span className="flex items-center gap-2">
                        Chat
                        {unreadCount > 0 && (
                          <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                            {unreadCount}
                          </span>
                        )}
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggle(c.key)}
                      className={
                        joined
                          ? "px-3 py-1 rounded-full border border-red-300 text-red-700 hover:bg-red-50"
                          : "px-3 py-1 rounded-full border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                      }
                    >
                      {joined ? "Leave" : "Join"}
                    </button>
                  </div>
                  {unreadCount > 0 && (
                    <span
                      className="pointer-events-none absolute right-4 top-4 h-3 w-3 rounded-full bg-amber-400 shadow-lg"
                      aria-label={`${unreadCount} unread community chat${unreadCount === 1 ? "" : "s"}`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="text-right">
          <button
            type="button"
            onClick={load}
            className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
          >
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}
