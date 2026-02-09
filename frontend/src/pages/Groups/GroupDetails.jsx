
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { groupService } from "../../services/group.service";
import { useAuth } from "../../hooks/useAuth";
import MapView from "../../components/map/MapView";
import { formatDistance, formatDuration, getOsrmRoute } from "../../utils/osrm";

export default function GroupDetails() {
  const { groupId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingMap, setLoadingMap] = useState(false);

  const isJoined = Boolean(group?.isJoined);

  const canDelete = useMemo(() => {
    const role = String(user?.role || "");
    if (role === "superAdmin") return true;
    const uid = user?._id || user?.id;
    const createdBy = group?.createdBy && typeof group.createdBy === "object" ? (group.createdBy?._id || group.createdBy?.id) : group?.createdBy;
    return uid && createdBy && String(uid) === String(createdBy);
  }, [group?.createdBy, user?._id, user?.id, user?.role]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await groupService.getGroupDetails(groupId);
        setGroup(res.group);
      } catch {
        setError("Failed to load group.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [groupId]);

  const myCoords = useMemo(() => {
    const c = user?.location?.coordinates;
    if (!Array.isArray(c) || c.length !== 2) return null;
    const lon = Number(c[0]);
    const lat = Number(c[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  }, [user?.location?.coordinates]);

  const groupCoords = useMemo(() => {
    const c = group?.location?.coordinates;
    if (!Array.isArray(c) || c.length !== 2) return null;
    const lon = Number(c[0]);
    const lat = Number(c[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  }, [group?.location?.coordinates]);

  useEffect(() => {
    let cancelled = false;

    async function loadMapData() {
      if (!groupId) return;
      if (!myCoords || !groupCoords) return;

      setLoadingMap(true);
      try {
        const r = await getOsrmRoute({
          profile: "driving",
          from: { lat: myCoords.lat, lon: myCoords.lon },
          to: { lat: groupCoords.lat, lon: groupCoords.lon },
        });

        if (cancelled) return;
        setRouteInfo({
          distanceMeters: r.distanceMeters,
          durationSeconds: r.durationSeconds,
          latLngs: r.latLngs,
        });
      } catch {
        if (cancelled) return;
        setRouteInfo(null);
      } finally {
        if (!cancelled) setLoadingMap(false);
      }
    }

    loadMapData();
    return () => {
      cancelled = true;
    };
  }, [groupId, myCoords, groupCoords]);

  async function join() {
    if (isJoined) return;
    setJoining(true);
    setError("");
    try {
      await groupService.joinGroup(groupId);
      const res = await groupService.getGroupDetails(groupId);
      setGroup(res.group);
    } catch {
      setError("Join failed.");
    } finally {
      setJoining(false);
    }
  }

  async function leave() {
    if (!isJoined) return;
    if (leaving) return;
    setLeaving(true);
    setError("");
    try {
      await groupService.leaveGroup(groupId);
      const res = await groupService.getGroupDetails(groupId);
      setGroup(res.group);
    } catch {
      setError("Leave failed.");
    } finally {
      setLeaving(false);
    }
  }

  async function deleteThisGroup() {
    if (!canDelete) return;
    if (deleting) return;
    const ok = window.confirm("Delete this group? This will remove its chat/feed/posts for everyone.");
    if (!ok) return;

    setDeleting(true);
    setError("");
    try {
      await groupService.deleteGroup(groupId);
      nav("/groups");
    } catch (e) {
      const msg = e?.response?.data?.message;
      setError(msg || "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white shadow rounded-lg p-6">
          <p className="text-gray-500">Loading group details...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-2xl font-semibold text-slate-900">Group not found</h2>
          <p className="text-gray-600 mt-2">
            The group you are looking for does not exist.
          </p>
          <Link
            to="/groups"
            className="inline-block mt-4 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
          >
            Back to groups
          </Link>
        </div>
      </div>
    );
  }

  const isDemoCauses = group.id === "g_causes";

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white shadow rounded-3xl p-6 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div className="space-y-3">
            <p className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-600">
              {isDemoCauses ? "Demo · Social causes" : "Community group"}
            </p>
            <h2 className="text-2xl font-bold text-slate-900">{group.name}</h2>
            <p className="text-gray-600">
              {group.description ||
                "This is a mock group description for development purposes. Real group details will appear here once your API is connected."}
            </p>
          </div>

          <div className="max-w-xs">
            <img
              src="https://img.freepik.com/free-vector/group-therapy-illustration-concept_52683-45727.jpg?semt=ais_hybrid&w=740&q=80"
              alt="Group illustration"
              className="w-full rounded-2xl border border-gray-200 shadow-sm"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg">{error}</div>
        )}

        {/* Join & Actions */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-900">Join this group</h3>
          <p className="text-gray-600 text-sm">
            By joining, you'll get access to group chat, meetup details, and updates from other members. AroundU focuses on group activities only.
          </p>
          <div className="flex flex-wrap gap-3 mt-2">
            <button
              onClick={join}
              disabled={joining || isJoined}
              className={
                isJoined
                  ? "bg-emerald-600 text-white px-4 py-2 rounded-full disabled:opacity-80 transition"
                  : "bg-emerald-600 text-white px-4 py-2 rounded-full hover:bg-emerald-700 disabled:opacity-50 transition"
              }
            >
              {joining ? "Joining..." : isJoined ? "Joined" : "Join group"}
            </button>

            {isJoined ? (
              <button
                onClick={leave}
                disabled={leaving}
                className="bg-rose-600 text-white px-4 py-2 rounded-full hover:bg-rose-700 disabled:opacity-50 transition"
              >
                {leaving ? "Leaving..." : "Leave group"}
              </button>
            ) : null}

            {canDelete ? (
              <button
                onClick={deleteThisGroup}
                disabled={deleting}
                className="px-4 py-2 rounded-full border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete group"}
              </button>
            ) : null}
            <Link
              to={`/groups/${groupId}/feed`}
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
            >
              Open group feed
            </Link>
            <Link
              to={`/groups/${groupId}/chat`}
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
            >
              Open group chat
            </Link>
            <Link
              to="/groups"
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100"
            >
              Back to all groups
            </Link>
          </div>
        </div>

        {/* Info sections */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h4 className="text-lg font-semibold text-slate-900">What happens in this group?</h4>
            <p className="text-gray-600 mt-2 text-sm">
              Members coordinate meetups, share photos from activities, and track who’s attending. Once the backend is live, upcoming events or admin guidelines could be displayed here.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h4 className="text-lg font-semibold text-slate-900">Who is this for?</h4>
            <p className="text-gray-600 mt-2 text-sm">
              Ideal for people interested in volunteering, fitness, or local community projects. Designed for safe, activity-based engagement.
            </p>
          </div>
        </div>

        {/* Map + Route + Meeting points */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-semibold text-slate-900">Map</h4>
            {loadingMap ? (
              <div className="text-sm text-slate-600">Loading route…</div>
            ) : routeInfo ? (
              <div className="text-sm text-slate-700">
                {formatDistance(routeInfo.distanceMeters)} · {formatDuration(routeInfo.durationSeconds)}
              </div>
            ) : (
              <div className="text-sm text-slate-600">Route unavailable</div>
            )}
          </div>

          <div className="mt-3">
            <MapView
              groups={group ? [group] : []}
              myLocation={user?.location}
              routes={routeInfo?.latLngs ? [{ id: "me-to-group", latLngs: routeInfo.latLngs }] : []}
              className="h-[420px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
