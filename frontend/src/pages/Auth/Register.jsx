
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FilePickerButton from "../../components/common/FilePickerButton";
import OAuthButtons from "../../components/common/OAuthButtons";
import loginVideo from "../../assets/login_video.mp4";

export default function Register() {
  const nav = useNavigate();
  const { register, login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locStatus, setLocStatus] = useState("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreviewUrl("");
      return undefined;
    }

    const nextUrl = URL.createObjectURL(avatarFile);
    setAvatarPreviewUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [avatarFile]);

  function handleAvatarChange(e) {
    setError("");
    const file = e.target.files?.[0] || null;
    if (file && !String(file.type || "").startsWith("image/")) {
      setAvatarFile(null);
      setError("Please select a valid image file.");
      return;
    }
    setAvatarFile(file);
  }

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

    if (!avatarFile) {
      setError("Please upload an avatar image.");
      return;
    }

    if (!String(latitude).trim() || !String(longitude).trim()) {
      setError("Please provide your location (lat/lng). Use the button or enter manually.");
      return;
    }

    setLoading(true);
    try {
      await register({
        name,
        email,
        password,
        avatarFile,
        latitude,
        longitude,
      });

	  // Desired flow: register -> homepage (auto-login).
	  try {
		  await login({ email, password });
	  } catch {
		  // If auto-login fails for any reason, still send user to homepage.
	  }
	  nav("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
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
          Create your AroundU account
        </h2>
        <p className="mt-2 text-base text-slate-300">
          Start building local communities around shared interests.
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
              Full name
            </label>
            <input
              className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2.5 text-base text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Your full name"
              required
            />
          </div>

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

          <div>
            <label className="block text-sm font-semibold text-slate-200">
              Avatar (required)
            </label>
			<FilePickerButton
				accept="image/*"
				required
        onChange={handleAvatarChange}
				className="mt-2"
			/>

      {avatarPreviewUrl ? (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/50 p-3">
          <img
            src={avatarPreviewUrl}
            alt="Avatar preview"
            className="h-14 w-14 rounded-full object-cover ring-2 ring-white/10"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-100">Preview</p>
            <p className="truncate text-xs text-slate-300">{avatarFile?.name}</p>
          </div>
        </div>
      ) : null}
            <p className="mt-1 text-xs text-slate-400">
              The backend requires an avatar upload during registration.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-100">Location (required)</p>
                <p className="text-xs text-slate-300">
                  Used to show nearby groups. You can autofill or enter manually.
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

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-200">Latitude</label>
                <input
                  className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="e.g. 28.6139"
                  inputMode="decimal"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-200">Longitude</label>
                <input
                  className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="e.g. 77.2090"
                  inputMode="decimal"
                  required
                />
              </div>
            </div>
          </div>

          <button
            className="w-full rounded-full bg-emerald-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            disabled={loading}
            type="submit"
          >
            {loading ? "Creating…" : "Register"}
          </button>
        </form>

        {/* OAuth Divider + Buttons */}
        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-slate-400">or sign up with</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>
        <OAuthButtons className="mt-4" />

        {/* Footer */}
        <div className="mt-6 border-t border-white/10 pt-4 text-center text-base text-slate-300">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-emerald-400 hover:underline"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
    </div>
  );
}
