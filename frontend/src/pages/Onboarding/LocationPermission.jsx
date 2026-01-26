<<<<<<< HEAD
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "../../hooks/useLocation";

export default function LocationPermission() {
  const nav = useNavigate();
  const { locationStatus, requestAndSendLocationOnce } = useLocation();
  const [error, setError] = useState("");

  async function handleAllow() {
    setError("");
    try {
      await requestAndSendLocationOnce();
      nav("/dashboard");
    } catch {
      setError("Location permission denied or failed. You can retry.");
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-6 bg-white rounded-2xl shadow-md">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Enable location (one-time)
      </h2>
      <p className="text-slate-600 mb-4">
        AroundU uses your location once to show nearby groups and meeting places.
        No background tracking.
      </p>

      {error && (
        <div className="text-red-700 bg-red-100 px-3 py-2 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <button
          onClick={handleAllow}
          disabled={locationStatus === "requesting"}
          className={`flex-1 px-4 py-2 rounded-full font-semibold text-white shadow ${
            locationStatus === "requesting"
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          } transition`}
        >
          {locationStatus === "requesting" ? "Requesting..." : "Allow & Continue"}
        </button>

        <button
          onClick={() => nav("/dashboard")}
          className="flex-1 px-4 py-2 rounded-full border border-slate-300 text-slate-800 hover:bg-slate-100 transition"
        >
          Skip for now
        </button>
      </div>

      <div className="text-sm text-slate-500">
        Status: <span className="font-medium">{locationStatus}</span>
      </div>
    </div>
  );
}
=======
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "../../hooks/useLocation";

export default function LocationPermission() {
  const nav = useNavigate();
  const { locationStatus, requestAndSendLocationOnce } = useLocation();
  const [error, setError] = useState("");

  async function handleAllow() {
    setError("");
    try {
      await requestAndSendLocationOnce();
      nav("/dashboard");
    } catch {
      setError("Location permission denied or failed. You can retry.");
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-6 bg-white rounded-2xl shadow-md">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Enable location (one-time)
      </h2>
      <p className="text-slate-600 mb-4">
        AroundU uses your location once to show nearby groups and meeting places.
        No background tracking.
      </p>

      {error && (
        <div className="text-red-700 bg-red-100 px-3 py-2 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <button
          onClick={handleAllow}
          disabled={locationStatus === "requesting"}
          className={`flex-1 px-4 py-2 rounded-full font-semibold text-white shadow ${
            locationStatus === "requesting"
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          } transition`}
        >
          {locationStatus === "requesting" ? "Requesting..." : "Allow & Continue"}
        </button>

        <button
          onClick={() => nav("/dashboard")}
          className="flex-1 px-4 py-2 rounded-full border border-slate-300 text-slate-800 hover:bg-slate-100 transition"
        >
          Skip for now
        </button>
      </div>

      <div className="text-sm text-slate-500">
        Status: <span className="font-medium">{locationStatus}</span>
      </div>
    </div>
  );
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
