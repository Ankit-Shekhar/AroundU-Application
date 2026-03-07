import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { AUTH_STORAGE_KEYS, setAuthToken } from "../../config/api";

export default function OAuthCallback() {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshMe } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    async function handleCallback() {
      const accessToken = searchParams.get("accessToken");
      const refreshToken = searchParams.get("refreshToken");

      // Clean tokens from URL immediately (security: prevents them lingering in browser history)
      if (accessToken || refreshToken) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      if (!accessToken) {
        setError("Authentication failed. No token received.");
        setTimeout(() => nav("/login", { replace: true }), 3000);
        return;
      }

      // Store tokens
      try {
        localStorage.setItem(AUTH_STORAGE_KEYS.accessToken, accessToken);
        if (refreshToken) {
          localStorage.setItem(AUTH_STORAGE_KEYS.refreshToken, refreshToken);
        }
      } catch {
        // ignore storage errors
      }

      // Set auth header
      setAuthToken(accessToken);

      // Fetch user profile to hydrate AuthContext
      try {
        await refreshMe();
      } catch {
        // If fetching user fails, tokens are still stored - context will pick up on next reload
      }

      // Redirect to onboarding/location for new OAuth users (location [0,0])
      nav("/onboarding/location", { replace: true });
    }

    handleCallback();
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="rounded-xl border border-red-900/40 bg-red-950/60 px-6 py-4 text-red-200">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
        <p className="mt-4 text-slate-300">Signing you in...</p>
      </div>
    </div>
  );
}
