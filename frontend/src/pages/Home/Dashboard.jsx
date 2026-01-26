<<<<<<< HEAD
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "../../hooks/useLocation";
import { groupService } from "../../services/group.service";

/* ---------------- BUTTON STYLES ---------------- */

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-base font-semibold text-white shadow hover:bg-blue-700 transition";

const outlineBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50 transition";

const outlineSmallBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition";

/* ---------------- PAGE ---------------- */

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { locationStatus, requestAndSendLocationOnce } = useLocation();
  const nav = useNavigate();

  const [stats] = useState({
    groupsJoined: 3,
    upcomingMeetups: 1,
    messagesToday: 5,
  });

  const [suggestedGroups, setSuggestedGroups] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);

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
                src="/src/assets/images/meeting.jpg"
                alt="Community meeting"
                className="w-full object-cover"
              />
            </div>

            <button onClick={handleLogout} className={outlineSmallBtn}>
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
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              ["Groups joined", stats.groupsJoined, "Communities you’re part of"],
              ["Upcoming meetups", stats.upcomingMeetups, "Events in the next few days"],
              ["Messages today", stats.messagesToday, "Across your group chats"],
            ].map(([title, value, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
              >
                <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
                <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
                <p className="mt-1 text-sm text-slate-600">{desc}</p>
              </div>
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

            <div className="mt-5 space-y-3">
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
    </div>
  );
}
=======
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "../../hooks/useLocation";
import { groupService } from "../../services/group.service";

/* ---------------- BUTTON STYLES ---------------- */

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-base font-semibold text-white shadow hover:bg-blue-700 transition";

const outlineBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50 transition";

const outlineSmallBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition";

/* ---------------- PAGE ---------------- */

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { locationStatus, requestAndSendLocationOnce } = useLocation();
  const nav = useNavigate();

  const [stats] = useState({
    groupsJoined: 3,
    upcomingMeetups: 1,
    messagesToday: 5,
  });

  const [suggestedGroups, setSuggestedGroups] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);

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
                src="/src/assets/images/meeting.jpg"
                alt="Community meeting"
                className="w-full object-cover"
              />
            </div>

            <button onClick={handleLogout} className={outlineSmallBtn}>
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
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              ["Groups joined", stats.groupsJoined, "Communities you’re part of"],
              ["Upcoming meetups", stats.upcomingMeetups, "Events in the next few days"],
              ["Messages today", stats.messagesToday, "Across your group chats"],
            ].map(([title, value, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
              >
                <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
                <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
                <p className="mt-1 text-sm text-slate-600">{desc}</p>
              </div>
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

            <div className="mt-5 space-y-3">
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
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
