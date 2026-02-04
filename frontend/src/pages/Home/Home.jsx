
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "../../hooks/useLocation";
import { groupService } from "../../services/group.service";
import MapView from "../../components/map/MapView";
import landingVideo from "../../assets/landingPage_video.mp4";
import parkImage from "../../assets/park.jpg";
import worldImage from "../../assets/world.jpg";

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-blue-700 transition";

const outlineBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-base font-medium text-slate-700 hover:bg-slate-50 transition";

const DEMO_GROUPS = [
  {
    id: "demo_run",
    name: "Morning Run Crew",
    category: "fitness",
    location: { type: "Point", coordinates: [77.2090, 28.6139] }, // New Delhi
  },
  {
    id: "demo_cricket",
    name: "Sunday Cricket",
    category: "sports",
    location: { type: "Point", coordinates: [72.8777, 19.0760] }, // Mumbai
  },
  {
    id: "demo_clean",
    name: "Weekend Clean-Up",
    category: "social",
    location: { type: "Point", coordinates: [80.2707, 13.0827] }, // Chennai
  },
];

export default function Home() {
  const { user, isAuthed } = useAuth();
  const { locationStatus } = useLocation();

  const [nearbyGroups, setNearbyGroups] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadNearby() {
      if (!isAuthed) {
        setNearbyGroups([]);
        return;
      }

      try {
        const res = await groupService.getNearbyGroups({ radiusKm: 10 });
        if (cancelled) return;
        setNearbyGroups(res?.groups || []);
      } catch {
        if (cancelled) return;
        setNearbyGroups([]);
      }
    }

    loadNearby();
    return () => {
      cancelled = true;
    };
  }, [isAuthed]);

  const mapGroups = useMemo(() => {
    if (isAuthed && Array.isArray(nearbyGroups) && nearbyGroups.length > 0) return nearbyGroups;
    return DEMO_GROUPS;
  }, [isAuthed, nearbyGroups]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <div className="fixed inset-0 z-0">
        <video
          className="h-[100dvh] w-[100vw] object-cover pointer-events-none"
          src={landingVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 py-10 md:px-6">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950/65 backdrop-blur-md p-8 shadow-sm md:p-12">
          <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-6">
              <span className="inline-flex rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-white">
                AroundU · Local communities
              </span>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">
                Find your people
                <br className="hidden sm:block" />
                and meet offline.
              </h1>

              <p className="text-base leading-relaxed text-slate-200">
                AroundU helps you discover nearby groups for sports, fitness, volunteering,
                and social causes. It’s designed to get you out of the scroll and into real
                conversations.
              </p>

              <div className="flex flex-wrap gap-4">
                {isAuthed ? (
                  <>
                    <Link to="/dashboard" className={primaryBtn}>
                      Go to Dashboard
                    </Link>
                    <Link to="/groups" className={outlineBtn}>
                      Browse groups
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-emerald-700 transition"
                    >
                      Get started — it’s free
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 px-6 py-3 text-base font-semibold text-emerald-800 hover:bg-emerald-100 transition dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-200 dark:hover:bg-emerald-950/35"
                    >
                      I already have an account
                    </Link>
                  </>
                )}
              </div>

              <p className="text-sm text-slate-400">
                {isAuthed
                  ? `Signed in as ${user?.name || user?.email}. Location status: ${locationStatus}.`
                  : "Location is requested only once to find nearby groups — no tracking."}
              </p>
            </div>

            <div className="w-full max-w-sm">
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-white">
                <img
                  src={parkImage}
                  alt="People meeting in a park"
                  className="h-72 w-full object-cover"
                />
              </div>

			  <div className="mt-4 grid grid-cols-3 gap-3">
				{[
					["Nearby", "walking-distance"],
					["Groups", "not DMs"],
					["Offline", "first"],
				].map(([a, b]) => (
					<div key={a} className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-center">
						<div className="text-xs font-semibold text-slate-900">{a}</div>
						<div className="text-[11px] text-slate-500">{b}</div>
					</div>
				))}
			  </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">How AroundU works</h2>
              <p className="mt-2 text-base text-slate-600">
                Simple steps to get you from online → offline.
              </p>
            </div>
            {!isAuthed ? (
              <Link to="/register" className={outlineBtn}>
                Create account
              </Link>
            ) : null}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["1", "Share location once", "Used to suggest nearby groups — no background tracking."],
              ["2", "Join a group", "Pick sports, fitness, or social causes and join in."],
              ["3", "Meet up", "Use group chat + feed to coordinate, then go offline."],
            ].map(([step, title, desc]) => (
              <div key={step} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                  {step}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-base text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* STATS */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900">
              Built for Indian neighborhoods
            </h2>

            <p className="mt-3 text-base text-slate-600">
              From early morning cricket to weekend volunteering drives, AroundU makes it easier to
              step out and build genuine connections in your own city.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-6 text-center">
              {[
                ["10,000+", "members"],
                ["120+", "cities"],
                ["500+", "groups"],
              ].map(([num, label]) => (
                <div key={label}>
                  <p className="text-3xl font-bold text-blue-600">{num}</p>
                  <p className="mt-1 text-sm text-slate-500">{label} (demo)</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <img
                src={worldImage}
                alt="India map"
                className="h-64 w-full object-cover"
              />
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Thriving communities across metros and smaller cities — all focused on nearby,
              activity-based meetups.
            </p>
          </div>
        </section>

        {/* FEATURES */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">
            What you can do with AroundU
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["Join nearby groups", "Find interest-based groups close to your location."],
              ["Post & coordinate", "Share updates, meetups, and photos in group/community feeds."],
              ["Chat together", "Simple group chat to coordinate — no 1:1 matching."],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-3 text-base text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* MAP PREVIEW */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Explore what’s around you</h2>
              <p className="mt-2 text-base text-slate-600">
                {isAuthed
                  ? "A quick preview of nearby groups based on your saved location."
                  : "A preview of how groups appear on the map once you sign in."}
              </p>
            </div>

            {isAuthed ? (
              <Link to="/dashboard" className={outlineBtn}>
                Open Dashboard
              </Link>
            ) : (
              <Link to="/register" className={outlineBtn}>
                Sign up to see yours
              </Link>
            )}
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-[1fr,1.2fr] md:items-start">
            <div className="space-y-3">
              {(Array.isArray(mapGroups) ? mapGroups : []).slice(0, 4).map((g) => (
                isAuthed ? (
                  <div key={g.id || g._id || g.name} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="font-semibold text-slate-900">{g.name || "Group"}</div>
                    <div className="text-xs text-slate-600">
                      {g.category ? String(g.category) : "Suggested near you"}
                    </div>
                  </div>
                ) : (
                  <Link
                    key={g.id || g._id || g.name}
                    to="/register"
                    className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50"
                    aria-label={`Sign up to join ${g.name || "this group"}`}
                  >
                    <div className="font-semibold text-slate-900">{g.name || "Group"}</div>
                    <div className="text-xs text-slate-600">
                      {g.category ? String(g.category) : "Suggested near you"}
                    </div>
                  </Link>
                )
              ))}

              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                Tip: AroundU is designed to help you meet offline — chat is for coordination, not endless messaging.
              </div>
            </div>

            <div className="h-[360px] overflow-hidden rounded-2xl border border-slate-200">
              <MapView groups={mapGroups} myLocation={isAuthed ? user?.location : null} />
            </div>
          </div>
        </section>

        {/* SAFETY */}
        <section className="rounded-3xl bg-gradient-to-br from-red-50 to-white border border-red-100 p-8 shadow-sm">
          <h3 className="text-lg font-semibold text-red-900">Not a dating app</h3>
          <p className="mt-3 text-base text-red-800">
            AroundU is designed for community and group activities only. There is no swiping or
            one-to-one matching. Always meet in public places and follow common-sense safety.
          </p>
        </section>

        {/* CTA */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white">Ready to go offline?</h3>
              <p className="mt-2 text-base text-slate-200">
                Join a nearby group, coordinate quickly, and meet up in real life.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {isAuthed ? (
                <>
                  <Link to="/groups" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 transition">
                    Browse groups
                  </Link>
                  <Link to="/groups/create" className="inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white hover:bg-white/15 transition">
                    Create a group
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 transition">
                    Get started
                  </Link>
                  <Link to="/login" className="inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white hover:bg-white/15 transition">
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
