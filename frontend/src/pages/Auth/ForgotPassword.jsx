import React, { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../../services/auth.service";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setDone(false);
    setLoading(true);
    try {
      await authService.forgotPassword({ email, newPassword });
      setDone(true);
      setEmail("");
      setNewPassword("");
    } catch (err) {
      setError(err?.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center px-4 pt-14">
      <div className="w-full max-w-md self-start rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">Reset password</h2>
        <p className="mt-2 text-base text-slate-600">
          Enter details to reset your password.
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {done && (
          <div className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
            Password updated successfully. You can now log in.
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700">Email address</label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">New password</label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            className="w-full rounded-full bg-blue-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            disabled={loading}
            type="submit"
          >
            {loading ? "Submitting…" : "Update password"}
          </button>
        </form>

        <div className="mt-6 border-t pt-4 text-center text-base text-slate-600">
          Back to{" "}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
