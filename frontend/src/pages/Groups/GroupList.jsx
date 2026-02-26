import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { communityService } from "../../services/community.service";
import { useChatActivity } from "../../contexts/ChatActivityContext";
import statesImage from "../../assets/states.jpg";

const COMMUNITY_CATEGORIES = [
  { key: "sports", label: "Sports" },
  { key: "fitness", label: "Fitness" },
  { key: "social", label: "Social Causes" },
];

export default function GroupList() {
  const location = useLocation();
  const { getUnreadCount } = useChatActivity();
  const [communities, setCommunities] = useState([]);
  const [myCommunityKeys, setMyCommunityKeys] = useState(() => new Set());
  const [nearbyGroups, setNearbyGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const [sports, fitness, social, myComms, nearby, mine] = await Promise.all([
          communityService.getByCategory("sports"),
          communityService.getByCategory("fitness"),
          communityService.getByCategory("social"),
          communityService.getMyCommunities().catch(() => []),
          groupService.getNearbyGroups(),
          groupService.getMyGroups().catch(() => ({ groups: [] })),
        ]);

        setCommunities([sports, fitness, social].filter(Boolean));
        const keys = new Set((myComms || []).map((c) => String(c?.category || "").toLowerCase()));
        setMyCommunityKeys(keys);

        setNearbyGroups(nearby?.groups || []);
        setMyGroups(mine?.groups || []);
      } catch {
        setError("Failed to load groups.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (loading) return;
    const hash = String(location?.hash || "");
    if (!hash || hash.length < 2) return;
    const id = hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }, [loading, location?.hash]);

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
    <div className="relative max-w-5xl mx-auto p-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-400/10" />
        <div className="absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-400/10" />
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white/85 p-6 shadow-[0_12px_35px_rgba(15,23,42,0.10)] backdrop-blur-xl md:p-8 space-y-6 dark:border-slate-800/70 dark:bg-slate-900/35 dark:shadow-[0_12px_35px_rgba(0,0,0,0.35)]">
        <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-gradient-to-r from-white via-slate-50 to-white dark:border-slate-800/60 dark:bg-slate-950/40">
          <div className="relative h-40 md:h-52">
            <img
              src={statesImage}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover object-bottom opacity-95"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/55 via-white/10 to-white/55 dark:from-slate-950/55 dark:via-slate-950/15 dark:to-slate-950/55" />
            <div className="absolute inset-0 flex items-center px-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white dark:drop-shadow">Groups</h2>
                <p className="text-sm text-slate-600 dark:text-slate-200 dark:drop-shadow">Join interest-based groups and communities near you.</p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg dark:bg-red-950/40 dark:text-red-200 dark:border dark:border-red-900/60">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500 dark:text-slate-400">Loading groups…</p>
        ) : (
          <>
            <div id="my-groups" className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Groups joined</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">Your joined groups.</p>

              {myGroups.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
                  No joined groups yet.
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden dark:divide-slate-800 dark:border-slate-800">
                  {myGroups.map((g) => {
                    const groupRoomId = g.id || g._id;
                    const unreadCount = getUnreadCount("group", groupRoomId);
                    return (
                      <li
                        key={g.id || groupRoomId}
                        className="group relative flex items-center justify-between px-4 py-3 bg-white transition-all duration-200 hover:bg-blue-50 hover:shadow-md hover:-translate-y-0.5 focus-within:shadow-md focus-within:ring-2 focus-within:ring-blue-500/30 dark:bg-slate-900/45 dark:hover:bg-slate-900 dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.35)] dark:focus-within:ring-blue-400/30"
                      >
                        <span className="text-slate-800 font-medium dark:text-slate-100 truncate">{g.name}</span>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/groups/${g.id}/feed`}
                            className="px-3 py-1 border border-slate-300 rounded-full text-slate-700 transition-all duration-200 hover:bg-slate-100 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-blue-400/30"
                          >
                            Feed
                          </Link>
                          <Link
                            to={`/groups/${g.id}/chat`}
                            className="px-3 py-1 border border-slate-300 rounded-full text-slate-700 transition-all duration-200 hover:bg-slate-100 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-blue-400/30"
                          >
                            Chat
                          </Link>
                          <Link
                            to={`/groups/${g.id}`}
                            className="px-3 py-1 border border-slate-300 rounded-full text-slate-700 transition-all duration-200 hover:bg-slate-100 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-blue-400/30"
                          >
                            Details
                          </Link>
                        </div>
                        {unreadCount > 0 && (
                          <span
                            className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-amber-400 shadow-lg"
                            aria-label={`${unreadCount} unread group chat${unreadCount === 1 ? "" : "s"}`}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div id="communities" className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Communities</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Categories are now communities (sports/fitness/social). Each community has its own feed.
              </p>

              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden dark:divide-slate-800 dark:border-slate-800">
                {COMMUNITY_CATEGORIES.map((c) => {
                  const joined = myCommunityKeys.has(c.key);
                  const community = communities.find((x) => String(x?.category) === c.key);
                  const communityRoomId = community?.id || community?._id || c.key;
                  const communityUnread = getUnreadCount("community", communityRoomId);
                  return (
                    <li
                      key={c.key}
                      className="group relative flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-4 py-3 bg-white transition-all duration-200 hover:bg-blue-50 hover:shadow-md hover:-translate-y-0.5 focus-within:shadow-md focus-within:ring-2 focus-within:ring-blue-500/30 dark:bg-slate-900/45 dark:hover:bg-slate-900 dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.35)] dark:focus-within:ring-blue-400/30"
                    >
                      <div>
                        <div className="text-slate-800 font-medium dark:text-slate-100">{community?.name || c.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Category: {c.key}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/communities/${c.key}`}
                          className="px-3 py-1 border border-slate-300 rounded-full text-slate-700 transition-all duration-200 hover:bg-slate-100 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-blue-400/30"
                        >
                          Open feed
                        </Link>
                        <Link
                          to={`/communities/${c.key}/chat`}
                          className="px-3 py-1 border border-slate-300 rounded-full text-slate-700 transition-all duration-200 hover:bg-slate-100 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-blue-400/30"
                        >
                          Chat
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleCommunity(c.key)}
                          className={
                            joined
                              ? "px-3 py-1 rounded-full border border-red-300 text-red-700 transition-all duration-200 hover:bg-red-50 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-red-500/25 dark:border-red-700 dark:text-red-200 dark:hover:bg-red-950/40 dark:focus:ring-red-400/25"
                              : "px-3 py-1 rounded-full border border-emerald-300 text-emerald-700 transition-all duration-200 hover:bg-emerald-50 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 dark:border-emerald-700 dark:text-emerald-200 dark:hover:bg-emerald-950/40 dark:focus:ring-emerald-400/25"
                          }
                        >
                          {joined ? "Leave" : "Join"}
                        </button>
                        {communityUnread > 0 && (
                          <span
                            className="h-3 w-3 rounded-full bg-amber-400 shadow-lg"
                            aria-label={`${communityUnread} unread community chat${communityUnread === 1 ? "" : "s"}`}
                            title={`${communityUnread} unread`}
                          />
                        )}
                      </div>
                      {communityUnread > 0 && (
                        <span
                          className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-amber-400 shadow-lg"
                          aria-label={`${communityUnread} unread community chat${communityUnread === 1 ? "" : "s"}`}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div id="nearby-groups" className="space-y-2 mt-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Nearby groups</h3>
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden dark:divide-slate-800 dark:border-slate-800">
                {nearbyGroups.map((group) => (
                  <li
                    key={group.id}
                    className="group flex items-center justify-between px-4 py-3 bg-white transition-all duration-200 hover:bg-blue-50 hover:shadow-md hover:-translate-y-0.5 focus-within:shadow-md focus-within:ring-2 focus-within:ring-blue-500/30 dark:bg-slate-900/45 dark:hover:bg-slate-900 dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.35)] dark:focus-within:ring-blue-400/30"
                  >
                    <span className="text-slate-800 font-medium dark:text-slate-100 truncate">{group.name}</span>
                    <Link
                      to={`/groups/${group.id}`}
                      className="px-3 py-1 border border-slate-300 rounded-full text-slate-700 transition-all duration-200 hover:bg-slate-100 hover:shadow-sm hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-blue-400/30"
                    >
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 text-center">
              <Link
                to="/groups/create"
                className="inline-block bg-blue-600 text-white px-5 py-2 rounded-full font-semibold shadow transition-all duration-200 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/40 active:translate-y-0 dark:focus:ring-blue-400/40"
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