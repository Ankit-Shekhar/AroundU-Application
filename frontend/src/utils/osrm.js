const OSRM_BASE = "https://router.project-osrm.org";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

function roundCoord(value, decimals = 4) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

function buildCacheKey({ profile, from, to }) {
  const fLat = roundCoord(from.lat, 4);
  const fLon = roundCoord(from.lon, 4);
  const tLat = roundCoord(to.lat, 4);
  const tLon = roundCoord(to.lon, 4);
  if (fLat === null || fLon === null || tLat === null || tLon === null) return null;
  return `osrm:${profile}:${fLat},${fLon}:${tLat},${tLon}`;
}

function loadCache(key) {
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const expiresAt = Number(parsed?.expiresAt);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed?.value ?? null;
  } catch {
    return null;
  }
}

function saveCache(key, value) {
  if (!key) return;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ expiresAt: Date.now() + TTL_MS, value })
    );
  } catch {
    // ignore storage failures
  }
}

function toLeafletLatLngs(geoJsonLineString) {
  const coords = geoJsonLineString?.coordinates;
  if (!Array.isArray(coords)) return [];
  return coords
    .map((c) => {
      const lon = Number(c?.[0]);
      const lat = Number(c?.[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      return [lat, lon];
    })
    .filter(Boolean);
}

export async function getOsrmRoute({
  profile = "driving",
  from,
  to,
} = {}) {
  if (!from || !to) throw new Error("from/to required");
  const fromLat = Number(from.lat);
  const fromLon = Number(from.lon);
  const toLat = Number(to.lat);
  const toLon = Number(to.lon);
  if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite)) {
    throw new Error("Invalid coordinates");
  }

  const cacheKey = buildCacheKey({ profile, from, to });
  const cached = loadCache(cacheKey);
  if (cached) return cached;

  const url = `${OSRM_BASE}/route/v1/${encodeURIComponent(profile)}/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`OSRM error ${resp.status}`);
  const json = await resp.json();
  const route = json?.routes?.[0];
  if (!route) throw new Error("No route");

  const value = {
    distanceMeters: Number(route.distance) || 0,
    durationSeconds: Number(route.duration) || 0,
    latLngs: toLeafletLatLngs(route.geometry),
  };

  saveCache(cacheKey, value);
  return value;
}

export function formatDistance(meters) {
  const m = Number(meters);
  if (!Number.isFinite(m)) return "-";
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(2)} km`;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.round(s / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return `${hrs} hr ${rem} min`;
}
