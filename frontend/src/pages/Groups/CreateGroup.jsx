<<<<<<< HEAD
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { GROUP_CATEGORIES } from "../../constants/groupCategories";

export default function CreateGroup() {
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [category, setCategory] = useState(GROUP_CATEGORIES[0].key);
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter a group name.");
      return;
    }

    setLoading(true);
    try {
      const payload = { name, category, description, rules };
      const res = await groupService.createGroup(payload);
      nav(`/groups/${res.group.id}`);
    } catch {
      setError("Failed to create group. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          {/* HEADER */}
          <div className="mb-8 max-w-2xl">
            <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-blue-700">
              Create a new group
            </span>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Start a local community on AroundU
            </h2>

            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Create a group for sports, fitness, learning, or social causes. Nearby people will be
              able to discover and join once your location is shared.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-100 px-4 py-3 text-base text-red-700">
              {error}
            </div>
          )}

          {/* CONTENT GRID */}
          <div className="grid gap-8 md:grid-cols-[1.6fr,1fr]">
            {/* FORM */}
            <form onSubmit={onSubmit} className="space-y-6">
              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Group name
                </label>
                <input
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Sunday Football at Central Park"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Category
                </label>
                <select
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {GROUP_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Short description
                </label>
                <textarea
                  rows={4}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="What is this group about? How often do you meet?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Group guidelines <span className="text-slate-500">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Be respectful, arrive on time, keep conversations relevant."
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? "Creating group…" : "Create group"}
              </button>
            </form>

            {/* TIPS */}
            <aside className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="text-xl font-semibold text-slate-900">
                Tips for a strong group
              </h3>

              <ul className="mt-4 space-y-3 text-base text-slate-600 list-disc list-inside">
                <li>
                  Use a clear name so people instantly understand what the group does and where it
                  meets.
                </li>
                <li>
                  Mention frequency and typical time (morning, evening, weekends).
                </li>
                <li>
                  Add simple guidelines to keep the group safe and welcoming.
                </li>
                <li>
                  AroundU is for activities and community — not dating or one-to-one matching.
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
=======
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { GROUP_CATEGORIES } from "../../constants/groupCategories";

export default function CreateGroup() {
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [category, setCategory] = useState(GROUP_CATEGORIES[0].key);
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter a group name.");
      return;
    }

    setLoading(true);
    try {
      const payload = { name, category, description, rules };
      const res = await groupService.createGroup(payload);
      nav(`/groups/${res.group.id}`);
    } catch {
      setError("Failed to create group. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          {/* HEADER */}
          <div className="mb-8 max-w-2xl">
            <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-blue-700">
              Create a new group
            </span>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Start a local community on AroundU
            </h2>

            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Create a group for sports, fitness, learning, or social causes. Nearby people will be
              able to discover and join once your location is shared.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-100 px-4 py-3 text-base text-red-700">
              {error}
            </div>
          )}

          {/* CONTENT GRID */}
          <div className="grid gap-8 md:grid-cols-[1.6fr,1fr]">
            {/* FORM */}
            <form onSubmit={onSubmit} className="space-y-6">
              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Group name
                </label>
                <input
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Sunday Football at Central Park"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Category
                </label>
                <select
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {GROUP_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Short description
                </label>
                <textarea
                  rows={4}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="What is this group about? How often do you meet?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-base font-semibold text-slate-800">
                  Group guidelines <span className="text-slate-500">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Be respectful, arrive on time, keep conversations relevant."
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? "Creating group…" : "Create group"}
              </button>
            </form>

            {/* TIPS */}
            <aside className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="text-xl font-semibold text-slate-900">
                Tips for a strong group
              </h3>

              <ul className="mt-4 space-y-3 text-base text-slate-600 list-disc list-inside">
                <li>
                  Use a clear name so people instantly understand what the group does and where it
                  meets.
                </li>
                <li>
                  Mention frequency and typical time (morning, evening, weekends).
                </li>
                <li>
                  Add simple guidelines to keep the group safe and welcoming.
                </li>
                <li>
                  AroundU is for activities and community — not dating or one-to-one matching.
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
