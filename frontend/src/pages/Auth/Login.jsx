
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import loginVideo from "../../assets/login_video.mp4";
import OAuthButtons from "../../components/common/OAuthButtons";

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password });
      nav("/onboarding/location");
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <div className="fixed inset-0 z-0">
        <video
          className="h-[100dvh] w-[100vw] object-cover pointer-events-none"
          src={loginVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      </div>
      <div className="relative z-10 min-h-screen flex justify-center px-4 pt-14">
        <div className="w-full max-w-md self-start rounded-2xl border border-white/10 bg-slate-950/70 backdrop-blur-md p-6 shadow-lg sm:p-8">
        {/* Heading */}
        <h2 className="text-2xl font-bold text-slate-100">
          Log in to AroundU
        </h2>
        <p className="mt-2 text-base text-slate-300">
          Connect with nearby communities and real-world groups.
        </p>

        {/* Error */}
        {error && (
          <div className="mt-4 rounded-lg border border-red-900/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-200">
              Email address
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2.5 text-base text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-200">
              Password
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2.5 text-base text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            className="w-full rounded-full bg-emerald-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            disabled={loading}
            type="submit"
          >
            {loading ? "Signing in…" : "Login"}
          </button>

          <div className="text-center text-sm text-slate-600">
            <Link to="/forgot-password" className="font-semibold text-emerald-400 hover:underline">
              Forgot password?
            </Link>
          </div>
        </form>

        {/* OAuth Divider + Buttons */}
        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-slate-400">or continue with</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>
        <OAuthButtons className="mt-4" />

        {/* Footer */}
        <div className="mt-6 border-t border-white/10 pt-4 text-center text-base text-slate-300">
          New here?{" "}
          <Link
            to="/register"
            className="font-semibold text-emerald-400 hover:underline"
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
    </div>
  );
}
