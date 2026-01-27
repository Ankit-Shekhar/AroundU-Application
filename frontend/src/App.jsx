import React, { useState } from "react";
import { BrowserRouter, Link } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";

import AuthProvider from "./contexts/AuthContext";
import ThemeProvider from "./contexts/ThemeContext";
import LocationProvider from "./contexts/LocationContext";
import SocketProvider from "./contexts/SocketContext";
import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";

import logo from "./assets/logo.png";   
import logo1 from "./assets/logo1.png";

/* ---------------- SOCKET LAYER ---------------- */
function SocketLayer({ children }) {
  const { token, isAuthed } = useAuth();

  return (
    <SocketProvider token={token} isAuthed={isAuthed}>
      {children}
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
  const themeApi = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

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
              <Link className="hover:text-blue-600 text-lg font-medium" to="/">Home</Link>
              <Link className="hover:text-blue-600 text-lg font-medium" to="/dashboard">Dashboard</Link>
              <Link className="hover:text-blue-600 text-lg font-medium" to="/groups">Groups</Link>
              <Link className="hover:text-blue-600 text-lg font-medium" to="/groups/create">Create group</Link>
            </>
          )}
        </nav>

        {/* Right */}
        <div className="hidden md:flex items-center gap-6">
          {isAuthed ? (
            <>
              <button
                type="button"
                onClick={() => themeApi?.toggleTheme?.()}
                disabled={themeApi?.saving}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
                title="Toggle dark mode"
              >
                {themeApi?.theme === "dark" ? "Light" : "Dark"}
              </button>

              <span className="text-base text-slate-600 font-medium dark:text-slate-300">{user?.name || user?.email}</span>
              <button
                onClick={handleLogout}
                className="rounded-full bg-slate-900 px-6 py-3 text-base font-semibold text-white hover:bg-slate-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xl font-bold text-slate-700 hover:text-blue-600 px-6 py-3 rounded-md transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-blue-600 px-8 py-3 text-xl font-bold text-white hover:bg-blue-700 transition"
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
                <button
                  type="button"
                  onClick={() => {
                    themeApi?.toggleTheme?.();
                    setMobileOpen(false);
                  }}
                  disabled={themeApi?.saving}
                  className="block w-full rounded-lg px-4 py-3 text-left text-lg font-semibold hover:bg-slate-100 disabled:opacity-60 dark:hover:bg-slate-900"
                >
                  {themeApi?.theme === "dark" ? "Switch to light" : "Switch to dark"}
                </button>
                <Link className="block rounded-lg px-4 py-3 text-lg font-semibold hover:bg-slate-100" to="/dashboard">Dashboard</Link>
                <Link className="block rounded-lg px-4 py-3 text-lg font-semibold hover:bg-slate-100" to="/groups">Groups</Link>
                <Link className="block rounded-lg px-4 py-3 text-lg font-semibold hover:bg-slate-100" to="/groups/create">Create group</Link>

                <div className="mt-3 flex items-center justify-between border-t pt-3">
                  <span className="text-sm text-slate-500">{user?.name || user?.email}</span>
                  <button
                    onClick={handleLogout}
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  className="rounded-lg bg-slate-900 px-6 py-4 text-center text-xl font-bold text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-6 py-4 text-center text-xl font-bold text-white"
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

/* ---------------- ROOT ---------------- */
export default function App() {
  return (
    <BrowserRouter>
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
