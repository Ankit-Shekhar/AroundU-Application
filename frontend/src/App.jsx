import React, { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Link, useLocation } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";

import AuthProvider from "./contexts/AuthContext";
import ThemeProvider from "./contexts/ThemeContext";
import LocationProvider from "./contexts/LocationContext";
import SocketProvider from "./contexts/SocketContext";
import { ChatActivityProvider, useChatActivity } from "./contexts/ChatActivityContext";
import { useAuth } from "./hooks/useAuth";
import TopProgressBar from "./components/common/TopProgressBar";
import { startRouteTransition } from "./utils/loadingIndicator";

import logo from "./assets/logo.png";   
import logo1 from "./assets/logo1.png";

/* ---------------- SOCKET LAYER ---------------- */
function SocketLayer({ children }) {
  const { token, isAuthed } = useAuth();

  return (
    <SocketProvider token={token} isAuthed={isAuthed}>
      <ChatActivityProvider>
        {children}
      </ChatActivityProvider>
    </SocketProvider>
  );
}

/* ---------------- ICONS ---------------- */
function MenuIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

function CloseIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6l-12 12" />
    </svg>
  );
}

/* ---------------- HEADER ---------------- */
function AppHeader() {
  const { isAuthed, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { activeRoom, getOtherUnreadSummary } = useChatActivity();
  const otherUnreadSummary = getOtherUnreadSummary(activeRoom?.roomType, activeRoom?.roomId);
  const hasGroupUnread = otherUnreadSummary.rooms > 0;

  const groupBadge = hasGroupUnread ? (
    <span
      className="h-3 w-3 rounded-full bg-amber-400 shadow-md"
      aria-label={`New messages in ${otherUnreadSummary.rooms} other chat${otherUnreadSummary.rooms === 1 ? "" : "s"}`}
    />
  ) : null;

  const activeKey = useMemo(() => {
    const pathname = location?.pathname || "/";
    if (pathname === "/") return "home";
    if (pathname.startsWith("/dashboard")) return "dashboard";
    if (pathname === "/groups/create") return "create";
    if (pathname.startsWith("/groups")) return "groups";
    return null;
  }, [location?.pathname]);

  const navItemClass = (key) => {
    const isActive = activeKey === key;
    return [
      "text-lg font-medium transition",
      isActive
        ? "text-blue-700 dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/30 px-3 py-2 rounded-full shadow-sm ring-2 ring-blue-200/70 dark:ring-blue-900/40"
        : "hover:text-blue-600 dark:hover:text-blue-300",
    ].join(" ");
  };

  const mobileNavItemClass = (key) => {
    const isActive = activeKey === key;
    return [
      "block rounded-lg px-4 py-3 text-lg font-semibold transition",
      isActive ? "bg-blue-50 text-blue-700 ring-2 ring-blue-200" : "hover:bg-slate-100",
    ].join(" ");
  };

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="AroundU Logo" className="h-10 w-10 rounded-full object-cover" />
          <img src={logo1} alt="AroundU Logo" className="h-10 w-auto object-cover" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-base font-semibold text-slate-700 dark:text-slate-200">
          {isAuthed && (
            <>
                <Link className={navItemClass("home")} to="/">Home</Link>
                <Link className={navItemClass("dashboard")} to="/dashboard">Dashboard</Link>
                <Link className={navItemClass("groups")} to="/groups">
                  <span className="flex items-center gap-2">
                    Groups
                    {groupBadge}
                  </span>
                </Link>
                <Link className={navItemClass("create")} to="/groups/create">Create group</Link>
            </>
          )}
        </nav>

        {/* Right */}
        <div className="hidden md:flex items-center gap-6">
          {isAuthed ? (
            <>
              <span className="text-base text-slate-600 font-medium dark:text-slate-300">{user?.name || user?.email}</span>
              <button
                onClick={handleLogout}
                className="rounded-full bg-rose-600 px-6 py-3 text-base font-semibold text-white hover:bg-rose-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xl font-bold text-emerald-700 hover:text-emerald-600 hover:bg-emerald-50/60 px-6 py-3 rounded-md transition dark:text-emerald-300 dark:hover:bg-emerald-950/25"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-emerald-600 px-8 py-3 text-xl font-bold text-white hover:bg-emerald-700 transition"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden rounded-full border border-slate-300 p-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-900"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-3 px-4 py-4">
            {/* Mobile Logo */}
            <div className="flex items-center gap-3 mb-4">
            </div>

            {isAuthed ? (
              <>
                <Link className={mobileNavItemClass("home")} to="/" onClick={() => setMobileOpen(false)}>Home</Link>
                <Link className={mobileNavItemClass("dashboard")} to="/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <Link className={mobileNavItemClass("groups")} to="/groups" onClick={() => setMobileOpen(false)}>
                  <span className="flex items-center gap-2">
                    Groups
                    {groupBadge}
                  </span>
                </Link>
                <Link className={mobileNavItemClass("create")} to="/groups/create" onClick={() => setMobileOpen(false)}>Create group</Link>

                <div className="mt-3 flex items-center justify-between border-t pt-3">
                  <span className="text-sm text-slate-500">{user?.name || user?.email}</span>
                  <button
                    onClick={handleLogout}
                    className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  className="rounded-lg bg-emerald-600 px-6 py-4 text-center text-xl font-bold text-white hover:bg-emerald-700 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-600 px-6 py-4 text-center text-xl font-bold text-white hover:bg-emerald-700 transition"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------- APP SHELL ---------------- */
function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}

function RouteTransitionHandler() {
  const location = useLocation();

  useEffect(() => {
    const stop = startRouteTransition();
    return stop;
  }, [location.pathname]);

  return null;
}

/* ---------------- ROOT ---------------- */
export default function App() {
  return (
    <BrowserRouter>
      <TopProgressBar />
      <RouteTransitionHandler />
      <AuthProvider>
        <ThemeProvider>
          <LocationProvider>
            <SocketLayer>
              <AppShell>
                <AppRoutes />
              </AppShell>
            </SocketLayer>
          </LocationProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
