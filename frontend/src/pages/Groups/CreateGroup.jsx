
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { GROUP_CATEGORIES } from "../../constants/groupCategories";
import { GROUP_SUBCATEGORIES, getDefaultSubcategory } from "../../constants/groupSubcategories";
import MapView from "../../components/map/MapView";

export default function CreateGroup() {
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [category, setCategory] = useState(GROUP_CATEGORIES[0].key);
  const [subCategory, setSubCategory] = useState(getDefaultSubcategory(GROUP_CATEGORIES[0].key));
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");

  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radius, setRadius] = useState("");
  const [locStatus, setLocStatus] = useState("idle");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const latNum = Number.parseFloat(latitude);
  const lonNum = Number.parseFloat(longitude);
  const hasPreviewCoords = Number.isFinite(latNum) && Number.isFinite(lonNum);
  const radiusKmNum = Number.parseFloat(radius);
  const radiusMeters = Number.isFinite(radiusKmNum) && radiusKmNum > 0 ? radiusKmNum * 1000 : null;

  async function autofillLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not available in this browser.");
      return;
    }

    setLocStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(String(position.coords.latitude));
        setLongitude(String(position.coords.longitude));
        setLocStatus("ready");
      },
      () => {
        setLocStatus("denied");
        setError("Location permission denied. Enter coordinates manually.");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter a group name.");
      return;
    }

    if (!String(latitude).trim() || !String(longitude).trim()) {
      setError("Please provide group location (lat/lng). Use the button or enter manually.");
      return;
    }

    if (!String(subCategory).trim()) {
      setError("Please select a sub-category.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name,
        category,
        subCategory,
        description,
        latitude,
        longitude,
        radiusKm: radius ? Number(radius) : undefined,
      };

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
                  onChange={(e) => {
                    const next = e.target.value;
                    setCategory(next);
                    setSubCategory(getDefaultSubcategory(next));
                  }}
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
                  Sub-category
                </label>
                <select
                  className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  required
                >
                  {(GROUP_SUBCATEGORIES?.[category] || []).map((sc) => (
                    <option key={sc.key} value={sc.key}>
                      {sc.label}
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
                <p className="mt-2 text-xs text-slate-500">
                  Note: guidelines are currently UI-only; backend doesn’t store this field.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">Group location (required)</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Required by the backend to place your group on the map.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={autofillLocation}
                    disabled={locStatus === "requesting"}
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {locStatus === "requesting" ? "Requesting…" : "Use my location"}
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">Latitude</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="e.g. 28.6139"
                      inputMode="decimal"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">Longitude</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="e.g. 77.2090"
                      inputMode="decimal"
                      required
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-semibold text-slate-700">
                    Group radius (optional, km)
                  </label>
                  <input
                    className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-blue-500"
                    value={radius}
                    onChange={(e) => setRadius(e.target.value)}
                    placeholder="e.g. 2"
                    inputMode="decimal"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    If provided, must be a positive number (backend expects km).
                  </p>
                </div>

        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-800">Live preview</h3>
            <span className="text-xs text-slate-500">Location + radius coverage</span>
          </div>
          <div className="mt-3">
            <MapView
              className="h-[260px] md:h-[300px]"
              groups={[]}
              myLocation={null}
              preview={
                hasPreviewCoords
                  ? { lat: latNum, lon: lonNum, radiusMeters: radiusMeters ?? undefined }
                  : null
              }
            />
            {!hasPreviewCoords ? (
              <p className="mt-2 text-xs text-slate-500">
                Enter valid latitude & longitude to preview on the map.
              </p>
            ) : null}
          </div>
        </div>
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
