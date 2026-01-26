<<<<<<< HEAD
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "../../hooks/useLocation";

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-blue-700 transition";

const outlineBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-base font-medium text-slate-700 hover:bg-slate-50 transition";

export default function Home() {
  const { user, isAuthed } = useAuth();
  const { locationStatus } = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 md:px-6">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 to-white border border-blue-100 p-8 shadow-sm md:p-12">
          <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-6">
              <span className="inline-flex rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-white">
                AroundU · Local communities
              </span>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
                Find your people <br className="hidden sm:block" />
                within walking distance.
              </h1>

              <p className="text-base leading-relaxed text-slate-600">
                AroundU helps you discover nearby groups for sports, fitness, study circles,
                volunteering, and social causes. Built for real-world meetups — not endless feeds
                or algorithms.
              </p>

              <div className="flex flex-wrap gap-4">
                {isAuthed ? (
                  <>
                    <Link to="/groups" className={primaryBtn}>
                      Browse nearby groups
                    </Link>
                    <Link to="/groups/create" className={outlineBtn}>
                      Create a group
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className={primaryBtn}>
                      Get started — it’s free
                    </Link>
                    <Link to="/login" className={outlineBtn}>
                      I already have an account
                    </Link>
                  </>
                )}
              </div>

              <p className="text-sm text-slate-500">
                {isAuthed
                  ? `Signed in as ${user?.name || user?.email}. Location status: ${locationStatus}.`
                  : "Your location is requested only once to find nearby groups — no tracking."}
              </p>
            </div>

            <div className="w-full max-w-sm">
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                <img
                  src="/src/assets/images/park.jpg"
                  alt="People meeting in a park"
                  className="h-72 w-full object-cover"
                />
              </div>
            </div>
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
                src="/src/assets/images/world.jpg"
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
              ["Meet in real life", "Public, safe, and meaningful real-world meetups."],
              ["Stay connected", "Coordinate easily through simple group chat."],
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

        {/* SAFETY */}
        <section className="rounded-3xl bg-gradient-to-br from-red-50 to-white border border-red-100 p-8 shadow-sm">
          <h3 className="text-lg font-semibold text-red-900">Not a dating app</h3>
          <p className="mt-3 text-base text-red-800">
            AroundU is designed for community and group activities only. There is no swiping or
            one-to-one matching. Always meet in public places and follow common-sense safety.
          </p>
        </section>
      </div>
    </div>
  );
}
=======
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "../../hooks/useLocation";

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-blue-700 transition";

const outlineBtn =
  "inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-base font-medium text-slate-700 hover:bg-slate-50 transition";

export default function Home() {
  const { user, isAuthed } = useAuth();
  const { locationStatus } = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 md:px-6">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 to-white border border-blue-100 p-8 shadow-sm md:p-12">
          <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-6">
              <span className="inline-flex rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-white">
                AroundU · Local communities
              </span>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
                Find your people <br className="hidden sm:block" />
                within walking distance.
              </h1>

              <p className="text-base leading-relaxed text-slate-600">
                AroundU helps you discover nearby groups for sports, fitness, study circles,
                volunteering, and social causes. Built for real-world meetups — not endless feeds
                or algorithms.
              </p>

              <div className="flex flex-wrap gap-4">
                {isAuthed ? (
                  <>
                    <Link to="/groups" className={primaryBtn}>
                      Browse nearby groups
                    </Link>
                    <Link to="/groups/create" className={outlineBtn}>
                      Create a group
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className={primaryBtn}>
                      Get started — it’s free
                    </Link>
                    <Link to="/login" className={outlineBtn}>
                      I already have an account
                    </Link>
                  </>
                )}
              </div>

              <p className="text-sm text-slate-500">
                {isAuthed
                  ? `Signed in as ${user?.name || user?.email}. Location status: ${locationStatus}.`
                  : "Your location is requested only once to find nearby groups — no tracking."}
              </p>
            </div>

            <div className="w-full max-w-sm">
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                <img
                  src="/src/assets/images/park.jpg"
                  alt="People meeting in a park"
                  className="h-72 w-full object-cover"
                />
              </div>
            </div>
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
                src="/src/assets/images/world.jpg"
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
              ["Meet in real life", "Public, safe, and meaningful real-world meetups."],
              ["Stay connected", "Coordinate easily through simple group chat."],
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

        {/* SAFETY */}
        <section className="rounded-3xl bg-gradient-to-br from-red-50 to-white border border-red-100 p-8 shadow-sm">
          <h3 className="text-lg font-semibold text-red-900">Not a dating app</h3>
          <p className="mt-3 text-base text-red-800">
            AroundU is designed for community and group activities only. There is no swiping or
            one-to-one matching. Always meet in public places and follow common-sense safety.
          </p>
        </section>
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
