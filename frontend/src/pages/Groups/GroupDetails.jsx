<<<<<<< HEAD
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { groupService } from "../../services/group.service";

export default function GroupDetails() {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await groupService.getGroupDetails(groupId);
        setGroup(res.group);
      } catch (e) {
        setError("Failed to load group.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [groupId]);

  async function join() {
    setJoining(true);
    setError("");
    try {
      await groupService.joinGroup(groupId);
      const res = await groupService.getGroupDetails(groupId);
      setGroup(res.group);
      alert("You joined this group (mock).");
    } catch (e) {
      setError("Join failed.");
    } finally {
      setJoining(false);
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
              disabled={joining}
              className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {joining ? "Joining..." : "Join group"}
            </button>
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
      </div>
    </div>
  );
}
=======
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { groupService } from "../../services/group.service";

export default function GroupDetails() {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await groupService.getGroupDetails(groupId);
        setGroup(res.group);
      } catch (e) {
        setError("Failed to load group.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [groupId]);

  async function join() {
    setJoining(true);
    setError("");
    try {
      await groupService.joinGroup(groupId);
      const res = await groupService.getGroupDetails(groupId);
      setGroup(res.group);
      alert("You joined this group (mock).");
    } catch (e) {
      setError("Join failed.");
    } finally {
      setJoining(false);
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
              disabled={joining}
              className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {joining ? "Joining..." : "Join group"}
            </button>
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
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
