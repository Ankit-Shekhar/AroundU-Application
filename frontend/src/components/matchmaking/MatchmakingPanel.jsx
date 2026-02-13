import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MatchmakingMap from "./MatchmakingMap";
import { groupService } from "../../services/group.service";
import { GROUP_CATEGORIES } from "../../constants/groupCategories";
import { GROUP_SUBCATEGORIES, getDefaultSubcategory } from "../../constants/groupSubcategories";

const MATCH_DURATION_SECONDS = 60;

export default function MatchmakingPanel({ user }) {
  const [category, setCategory] = useState(GROUP_CATEGORIES[0]?.key || "sports");
  const [subCategory, setSubCategory] = useState(getDefaultSubcategory(category));
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    setSubCategory(getDefaultSubcategory(category));
  }, [category]);

  const userHasLocation = useMemo(() => {
    const coords = user?.location?.coordinates;
    return (
      Array.isArray(coords) &&
      coords.length === 2 &&
      coords.every((value) => Number.isFinite(Number(value)))
    );
  }, [user]);

  const handleStartMatch = useCallback(async () => {
    if (!userHasLocation) return;
    setIsStarting(true);
    setError(null);
    try {
      const result = await groupService.startMatch({ category, subCategory });
      setSession(result);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Unable to start matchmaking");
    } finally {
      setIsStarting(false);
    }
  }, [category, subCategory, userHasLocation]);

  const refreshSession = useCallback(async () => {
    if (!session?.sessionId) return;
    if (session.status === "matched" || session.status === "expired") return;
    try {
      const updated = await groupService.getMatchStatus(session.sessionId);
      setSession(updated);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not refresh matchmaking state");
    }
  }, [session?.sessionId, session?.status]);

  useEffect(() => {
    if (!session?.sessionId) return;
    if (session.status === "matched" || session.status === "expired") return;
    const interval = setInterval(() => {
      refreshSession();
    }, 4500);
    return () => clearInterval(interval);
  }, [refreshSession, session?.sessionId, session?.status]);

  useEffect(() => {
    if (!session) {
      setNow(Date.now());
      return;
    }
    if (session.status === "matched" || session.status === "expired") {
      setNow(Date.now());
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [session]);

  const countdownSeconds = useMemo(() => {
    if (!session?.expiresAt) return 0;
    const expires = new Date(session.expiresAt).getTime();
    return Math.max(0, Math.round((expires - now) / 1000));
  }, [session?.expiresAt, now]);

  const progress = useMemo(() => {
    if (!session) return 0;
    const ratio = 1 - countdownSeconds / MATCH_DURATION_SECONDS;
    return Math.max(0, Math.min(1, ratio));
  }, [session, countdownSeconds]);

  const statusText = useMemo(() => {
    if (!session) return "Match players in your preferred category.";
    if (session.status === "matched" && session.group) {
      return `Group ready! ${session.group.name} has been formed.`;
    }
    if (session.status === "expired") {
      return "No matching crew was found in time. Explore nearby groups below.";
    }
    if (session.status === "processing") {
      return "Finalizing the match…";
    }
    return `Matching ${session.userCount}/${session.requiredCount} players for ${session.subCategory} (${category}).`;
  }, [session, category]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Matchmaking
          </div>
          <h3 className="text-xl font-semibold text-slate-900">Find your next activity crew</h3>
          <p className="text-sm text-slate-500">
            Start a quick matchmaking session that gathers at least five people from your chosen category.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleStartMatch}
            disabled={isStarting || !userHasLocation || session?.status === "waiting" || session?.status === "processing"}
            className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-base font-semibold text-white transition ${
              isStarting || session?.status === "waiting" || session?.status === "processing"
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {session && (session.status === "matched" || session.status === "expired")
              ? "Restart matchmaking"
              : "Match now"}
          </button>
          {!userHasLocation && (
            <p className="text-sm text-amber-600">Update your location to enable matching.</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-semibold text-slate-700">Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {GROUP_CATEGORIES.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-semibold text-slate-700">Sub-category</span>
          <select
            value={subCategory}
            onChange={(event) => setSubCategory(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {(GROUP_SUBCATEGORIES[category] || []).map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <MatchmakingMap
        className="mt-1"
        myLocation={user?.location}
        users={session?.users || []}
      />

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700">{statusText}</p>
          {session && session.status !== "matched" && session.status !== "expired" && (
            <span className="text-sm font-semibold text-indigo-600">{countdownSeconds}s</span>
          )}
        </div>
        <div className="h-1 rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
      </div>

      <div className="space-y-2">
        <div className="text-sm font-semibold text-slate-600">Currently in queue</div>
        <div className="flex flex-wrap gap-2">
          {(session?.users || []).map((player) => (
            <span
              key={player.userId}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700"
            >
              {player.name}
            </span>
          ))}
          {!session && <span className="text-sm text-slate-400">No users yet</span>}
        </div>
      </div>

      {session?.status === "matched" && session.group && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <p className="font-semibold text-emerald-900">Group ready</p>
          <p className="text-base font-semibold text-emerald-900">{session.group.name}</p>
          <p>
            Configuration assigned to <span className="font-medium">{session.configOwnerName || "a matchee"}</span>.
          </p>
          <Link
            to={`/groups/${session.group.id}`}
            className="mt-2 inline-flex cursor-pointer items-center rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            View group
          </Link>
        </div>
      )}
    </div>
  );
}
