
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "../../hooks/useLocation";
import { groupService } from "../../services/group.service";
import { communityService } from "../../services/community.service";
import MapView from "../../components/map/MapView";
import meetingImage from "../../assets/meeting.jpg";
import Feedback from "../../components/common/Feedback";

/* ---------------- BUTTON STYLES ---------------- */

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-base font-semibold text-white shadow hover:bg-blue-700 transition";

const outlineBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50 transition";

const outlineSmallBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition";

/* ---------------- PAGE ---------------- */

export default function Dashboard() {
  const { user, logout, refreshMe } = useAuth();
  const { locationStatus, requestAndSendLocationOnce } = useLocation();
  const nav = useNavigate();

  const [stats, setStats] = useState({
    groupsJoined: 0,
    communitiesJoined: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const [suggestedGroups, setSuggestedGroups] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      setLoadingStats(true);
      try {
        const [groupsRes, communities] = await Promise.all([
          groupService.getMyGroups().catch(() => ({ groups: [] })),
          communityService.getMyCommunities().catch(() => []),
        ]);

        if (cancelled) return;
        setStats({
          groupsJoined: Array.isArray(groupsRes?.groups) ? groupsRes.groups.length : 0,
          communitiesJoined: Array.isArray(communities) ? communities.length : 0,
        });
      } finally {
        if (!cancelled) setLoadingStats(false);
      }
    }

    loadStats();
    return () => {
      cancelled = true;
    };
  }, [user?._id, user?.id]);

  useEffect(() => {
    async function load() {
      setLoadingSuggestions(true);
      try {
        const nearby = await groupService.getNearbyGroups();
        setSuggestedGroups(nearby.groups || []);
      } catch {
        setSuggestedGroups([
          { id: "demo_run", name: "Morning Run Crew" },
          { id: "demo_vol", name: "Weekend Volunteering" },
        ]);
      } finally {
        setLoadingSuggestions(false);
      }
    }
    load();
  }, []);

  async function handleLogout() {
    await logout();
    nav("/login");
  }

  async function handleRefreshLocation() {
    try {
      await requestAndSendLocationOnce();
	  await refreshMe();
      alert("Location updated.");
    } catch {
      alert("Could not update location. Please check browser permission.");
    }
  }

  return (
    <div className="space-y-10">
      {/* ---------------- WELCOME ---------------- */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-blue-700">
              Dashboard
            </span>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Hi{user?.name ? `, ${user.name}` : ""} 👋
            </h2>

            <p className="text-base text-slate-600 max-w-xl">
              Here’s a quick overview of what’s happening around you and easy ways to jump back
              into your local communities.
            </p>

            <p className="text-sm text-slate-500">
              Location status:{" "}
              <span className="font-medium text-slate-800">{locationStatus}</span>
            </p>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <img
                src={meetingImage}
                alt="Community meeting"
                className="w-full object-cover"
              />
            </div>

            <button
              onClick={handleLogout}
              className={
                "inline-flex items-center justify-center rounded-full border border-rose-300 bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 " +
                "dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200 dark:hover:bg-rose-950/45"
              }
            >
              Logout
            </button>
          </div>
        </div>
      </section>

      {/* ---------------- MAIN GRID ---------------- */}
      <section className="grid gap-8 md:grid-cols-[2fr,1.3fr]">
        {/* LEFT */}
        <div className="space-y-8">
          {/* STATS */}
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              ["Groups joined", stats.groupsJoined, "Groups you’re part of", "/groups#my-groups"],
              ["Communities joined", stats.communitiesJoined, "Communities you’ve joined", "/groups#communities"],
            ].map(([title, value, desc, to]) => (
              <Link
                key={title}
                to={to}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {loadingStats ? "…" : value}
                </p>
                <p className="mt-1 text-sm text-slate-600">{desc}</p>
              </Link>
            ))}
          </div>

          {/* QUICK ACTIONS */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Quick actions</h3>
            <p className="mt-2 text-base text-slate-600">
              Browse groups, create something new, or refresh your location so suggestions stay
              accurate.
            </p>

            <div className="mt-5 flex flex-wrap gap-4">
              <Link to="/groups" className={primaryBtn}>
                Browse groups
              </Link>
              <Link to="/communities" className={outlineBtn}>
                Communities
              </Link>
              <Link to="/groups/create" className={outlineBtn}>
                Create a group
              </Link>
              <button onClick={handleRefreshLocation} className={outlineBtn}>
                Update my location
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          {/* SUGGESTIONS */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Suggested near you
            </h3>

            <p className="mt-2 text-base text-slate-600">
              Based on your one-time location, these groups might interest you.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-[1fr,1fr] md:items-start">
              <div className="space-y-3">
                {loadingSuggestions ? (
                  <p className="text-sm text-slate-500">Loading suggestions…</p>
                ) : suggestedGroups.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No suggestions yet. Try updating your location.
                  </p>
                ) : (
                  suggestedGroups.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{g.name}</p>
                        <p className="text-xs text-slate-500">
                          Within walking distance · Demo
                        </p>
                      </div>

                      <Link to={`/groups/${g.id}`} className={outlineSmallBtn}>
                        View
                      </Link>
                    </div>
                  ))
                )}
              </div>

              <div className="md:pl-2">
                  <MapView groups={suggestedGroups} myLocation={user?.location} />
              </div>
            </div>
          </div>

          {/* SAFETY */}
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-red-900">
              Safety reminder
            </h3>
            <p className="mt-3 text-base text-red-800">
              AroundU is built for group activities, not dating. Always meet in public places,
              share plans with someone you trust, and report anything that feels unsafe.
            </p>
          </div>
        </div>
      </section>

	  <section>
		  <Feedback />
	  </section>
    </div>
  );
}
