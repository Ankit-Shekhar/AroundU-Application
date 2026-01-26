<<<<<<< HEAD
// src/pages/Groups/GroupList.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { groupService } from "../../services/group.service";

export default function GroupList() {
  const [defaultGroups, setDefaultGroups] = useState([]);
  const [nearbyGroups, setNearbyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const defaults = await groupService.getDefaultGroups();
        const nearby = await groupService.getNearbyGroups();
        setDefaultGroups(defaults.groups || []);
        setNearbyGroups(nearby.groups || []);
      } catch (e) {
        setError("Failed to load groups.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="bg-white shadow rounded-3xl p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Groups</h2>
          <p className="text-gray-600">
            Join interest-based local communities near you.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">Loading groups…</p>
        ) : (
          <>
            {/* Default categories */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900">Default categories</h3>
              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-100 overflow-hidden">
                {defaultGroups.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between px-4 py-3 bg-white hover:bg-blue-50 transition"
                  >
                    <span className="text-slate-800 font-medium">{g.name}</span>
                    <Link
                      to={`/groups/${g.id}`}
                      className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
                    >
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nearby groups */}
            <div className="space-y-2 mt-6">
              <h3 className="text-lg font-semibold text-slate-900">Nearby groups</h3>
              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-100 overflow-hidden">
                {nearbyGroups.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between px-4 py-3 bg-white hover:bg-blue-50 transition"
                  >
                    <span className="text-slate-800 font-medium">{g.name}</span>
                    <Link
                      to={`/groups/${g.id}`}
                      className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
                    >
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Create new group button */}
            <div className="mt-6 text-center">
              <Link
                to="/groups/create"
                className="inline-block bg-blue-600 text-white px-5 py-2 rounded-full font-semibold shadow hover:bg-blue-700 transition"
              >
                Create a new group
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
=======
// src/pages/Groups/GroupList.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { groupService } from "../../services/group.service";

export default function GroupList() {
  const [defaultGroups, setDefaultGroups] = useState([]);
  const [nearbyGroups, setNearbyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const defaults = await groupService.getDefaultGroups();
        const nearby = await groupService.getNearbyGroups();
        setDefaultGroups(defaults.groups || []);
        setNearbyGroups(nearby.groups || []);
      } catch (e) {
        setError("Failed to load groups.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="bg-white shadow rounded-3xl p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Groups</h2>
          <p className="text-gray-600">
            Join interest-based local communities near you.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">Loading groups…</p>
        ) : (
          <>
            {/* Default categories */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900">Default categories</h3>
              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-100 overflow-hidden">
                {defaultGroups.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between px-4 py-3 bg-white hover:bg-blue-50 transition"
                  >
                    <span className="text-slate-800 font-medium">{g.name}</span>
                    <Link
                      to={`/groups/${g.id}`}
                      className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
                    >
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nearby groups */}
            <div className="space-y-2 mt-6">
              <h3 className="text-lg font-semibold text-slate-900">Nearby groups</h3>
              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-100 overflow-hidden">
                {nearbyGroups.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between px-4 py-3 bg-white hover:bg-blue-50 transition"
                  >
                    <span className="text-slate-800 font-medium">{g.name}</span>
                    <Link
                      to={`/groups/${g.id}`}
                      className="px-3 py-1 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
                    >
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Create new group button */}
            <div className="mt-6 text-center">
              <Link
                to="/groups/create"
                className="inline-block bg-blue-600 text-white px-5 py-2 rounded-full font-semibold shadow hover:bg-blue-700 transition"
              >
                Create a new group
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
