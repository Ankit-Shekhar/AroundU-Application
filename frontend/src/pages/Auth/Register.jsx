<<<<<<< HEAD
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Register() {
  const nav = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({ name, email, password });
      nav("/login");
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center px-4 pt-14">
      <div className="w-full max-w-md self-start rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        {/* Heading */}
        <h2 className="text-2xl font-bold text-slate-900">
          Create your AroundU account
        </h2>
        <p className="mt-2 text-base text-slate-600">
          Start building local communities around shared interests.
        </p>

        {/* Error */}
        {error && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Full name
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Email address
            </label>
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
            <label className="block text-sm font-semibold text-slate-700">
              Password
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            className="w-full rounded-full bg-blue-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            disabled={loading}
            type="submit"
          >
            {loading ? "Creating…" : "Register"}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 border-t pt-4 text-center text-base text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
=======
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Register() {
  const nav = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({ name, email, password });
      nav("/login");
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center px-4 pt-14">
      <div className="w-full max-w-md self-start rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        {/* Heading */}
        <h2 className="text-2xl font-bold text-slate-900">
          Create your AroundU account
        </h2>
        <p className="mt-2 text-base text-slate-600">
          Start building local communities around shared interests.
        </p>

        {/* Error */}
        {error && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Full name
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Email address
            </label>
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
            <label className="block text-sm font-semibold text-slate-700">
              Password
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            className="w-full rounded-full bg-blue-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            disabled={loading}
            type="submit"
          >
            {loading ? "Creating…" : "Register"}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 border-t pt-4 text-center text-base text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
