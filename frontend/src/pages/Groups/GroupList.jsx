
// src/pages/Groups/GroupList.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { communityService } from "../../services/community.service";

const COMMUNITY_CATEGORIES = [
  { key: "sports", label: "Sports" },
  { key: "fitness", label: "Fitness" },
  { key: "social", label: "Social Causes" },
];

export default function GroupList() {
  const [communities, setCommunities] = useState([]);
  const [myCommunityKeys, setMyCommunityKeys] = useState(() => new Set());
  const [nearbyGroups, setNearbyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const [sports, fitness, social, myComms, nearby] = await Promise.all([
          communityService.getByCategory("sports"),
          communityService.getByCategory("fitness"),
          communityService.getByCategory("social"),
          communityService.getMyCommunities().catch(() => []),
          groupService.getNearbyGroups(),
        ]);

        setCommunities([sports, fitness, social].filter(Boolean));
        const keys = new Set((myComms || []).map((c) => String(c.category || "").toLowerCase()));
        setMyCommunityKeys(keys);

        setNearbyGroups(nearby.groups || []);
      } catch {
        setError("Failed to load groups.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function toggleCommunity(category) {
    const key = String(category || "").toLowerCase();
    const next = new Set(myCommunityKeys);
    try {
      if (next.has(key)) {
        await communityService.leave(key);
        next.delete(key);
      } else {
        await communityService.join(key);
        next.add(key);
      }
      setMyCommunityKeys(next);
    } catch {
      setError("Failed to update community membership.");
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="bg-white shadow rounded-3xl p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Groups</h2>
          <p className="text-gray-600">
            Join interest-based local communities near you.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">Loading groups…</p>
        ) : (
          <>
            {/* Default communities */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900">Communities</h3>
              <p className="text-sm text-slate-600">
                Categories are now communities (sports/fitness/social). Each community has its own feed.
              </p>

              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-100 overflow-hidden">
                {COMMUNITY_CATEGORIES.map((c) => {
                  const joined = myCommunityKeys.has(c.key);
                  const comm = communities.find((x) => String(x?.category) === c.key);
                  return (
                    <li key={c.key} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-4 py-3 bg-white hover:bg-blue-50 transition">
                      <div>
                        <div className="text-slate-800 font-medium">{comm?.name || c.label}</div>
                        <div className="text-xs text-slate-500">Category: {c.key}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/communities/${c.key}`}
                          className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
                        >
                          Open feed
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleCommunity(c.key)}
                          className={
                            joined
                              ? "px-3 py-1 rounded-full border border-red-300 text-red-700 hover:bg-red-50"
                              : "px-3 py-1 rounded-full border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          }
                        >
                          {joined ? "Leave" : "Join"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Nearby groups */}
            <div className="space-y-2 mt-6">
              <h3 className="text-lg font-semibold text-slate-900">Nearby groups</h3>
              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-100 overflow-hidden">
                {nearbyGroups.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between px-4 py-3 bg-white hover:bg-blue-50 transition"
                  >
                    <span className="text-slate-800 font-medium">{g.name}</span>
                    <Link
                      to={`/groups/${g.id}`}
                      className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
                    >
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Create new group button */}
            <div className="mt-6 text-center">
              <Link
                to="/groups/create"
                className="inline-block bg-blue-600 text-white px-5 py-2 rounded-full font-semibold shadow hover:bg-blue-700 transition"
              >
                Create a new group
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
