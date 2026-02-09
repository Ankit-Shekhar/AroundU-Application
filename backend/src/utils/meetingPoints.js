import MeetingPointCache from "../models/meetingPointCache.model.js";

const OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function roundCoord(value, decimals = 4) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

function buildCacheKey({ activityKey, lat, lon, radiusMeters }) {
  return `meetingPoints:${activityKey}:${lat.toFixed(4)}:${lon.toFixed(4)}:${radiusMeters}`;
}

function toOverpassActivityKey(category, subCategory) {
  return `${String(category || "").trim().toLowerCase()}:${String(subCategory || "").trim().toLowerCase()}`;
}

function buildOverpassQuery({ lat, lon, radiusMeters, category, subCategory }) {
  const sc = String(subCategory || "").trim().toLowerCase();
  const radius = Math.max(100, Math.round(Number(radiusMeters) || 10000));

  // Minimal mapping. We can expand later without changing API.
  // We query multiple likely tags for better recall.
  const queries = [];

  if (category === "sports") {
    if (sc === "football") {
      queries.push(
        `["leisure"="pitch"]["sport"="soccer"]`,
        `["leisure"="pitch"]["sport"="football"]`,
        `["leisure"="stadium"]["sport"="soccer"]`,
        `["leisure"="sports_centre"]["sport"="soccer"]`
      );
    } else if (sc === "cricket") {
      queries.push(
        `["leisure"="pitch"]["sport"="cricket"]`,
        `["leisure"="sports_centre"]["sport"="cricket"]`
      );
    } else if (sc === "badminton") {
      queries.push(
        `["leisure"="sports_hall"]["sport"="badminton"]`,
        `["leisure"="sports_centre"]["sport"="badminton"]`
      );
    } else if (sc === "basketball") {
      queries.push(
        `["leisure"="pitch"]["sport"="basketball"]`,
        `["leisure"="sports_centre"]["sport"="basketball"]`
      );
    } else if (sc === "tennis") {
      queries.push(
        `["leisure"="pitch"]["sport"="tennis"]`,
        `["leisure"="sports_centre"]["sport"="tennis"]`
      );
    } else if (sc === "volleyball") {
      queries.push(
        `["leisure"="pitch"]["sport"="volleyball"]`,
        `["leisure"="sports_centre"]["sport"="volleyball"]`
      );
    } else if (sc === "running") {
      queries.push(
        `["leisure"="track"]`,
        `["leisure"="sports_centre"]["sport"="running"]`
      );
    }
  }

  if (category === "fitness") {
    if (sc === "gym") {
      queries.push(`["leisure"="fitness_centre"]`, `["sport"="fitness"]`);
    } else if (sc === "yoga") {
      queries.push(`["sport"="yoga"]`, `["leisure"="sports_centre"]["sport"="yoga"]`);
    } else if (sc === "cycling") {
      queries.push(`["amenity"="bicycle_rental"]`, `["route"="bicycle"]`);
    } else if (sc === "hiit") {
      queries.push(`["leisure"="fitness_station"]`, `["sport"="fitness"]`);
    }
  }

  if (category === "social") {
    if (sc === "volunteering" || sc === "cleanup") {
      queries.push(`["amenity"="community_centre"]`, `["office"="ngo"]`);
    } else if (sc === "bookclub") {
      queries.push(`["amenity"="library"]`, `["shop"="books"]`);
    } else if (sc === "coffee") {
      queries.push(`["amenity"="cafe"]`);
    }
  }

  // Fallback if mapping not found.
  if (queries.length === 0) {
    queries.push(`["leisure"~"sports_centre|pitch|sports_hall"]`);
  }

  const blocks = queries
    .map((q) => {
      return [
        `node(around:${radius},${lat},${lon})${q};`,
        `way(around:${radius},${lat},${lon})${q};`,
        `relation(around:${radius},${lat},${lon})${q};`,
      ].join("\n");
    })
    .join("\n");

  return `[
out:json
][timeout:25];
(
${blocks}
);
out center tags;`;
}

async function callOverpass(query, { timeoutMs = 25000 } = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(OVERPASS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: new URLSearchParams({ data: query }).toString(),
      signal: controller.signal,
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => "");
      throw new Error(`Overpass error: ${resp.status} ${resp.statusText}${text ? ` - ${text.slice(0, 140)}` : ""}`);
    }
    return await resp.json();
  } finally {
    clearTimeout(id);
  }
}

function extractItems(overpassJson) {
  const elements = Array.isArray(overpassJson?.elements) ? overpassJson.elements : [];
  const items = [];

  for (const el of elements) {
    const osmType = el?.type;
    const osmId = Number(el?.id);
    if (!osmType || !Number.isFinite(osmId)) continue;

    let lat = Number(el?.lat);
    let lon = Number(el?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      lat = Number(el?.center?.lat);
      lon = Number(el?.center?.lon);
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const name = typeof el?.tags?.name === "string" ? el.tags.name : "";

    items.push({
      osmType: String(osmType),
      osmId,
      name,
      lat,
      lon,
    });
  }

  // De-dupe and cap size (keep it light for UI)
  const seen = new Set();
  const unique = [];
  for (const it of items) {
    const key = `${it.osmType}:${it.osmId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(it);
    if (unique.length >= 30) break;
  }

  return unique;
}

export async function getCachedMeetingPoints({ category, subCategory, lat, lon, radiusMeters = 10000 }) {
  const rLat = roundCoord(lat, 4);
  const rLon = roundCoord(lon, 4);
  if (rLat === null || rLon === null) return null;

  const activityKey = toOverpassActivityKey(category, subCategory);
  const cacheKey = buildCacheKey({ activityKey, lat: rLat, lon: rLon, radiusMeters });

  const cacheDoc = await MeetingPointCache.findOne({ cacheKey });
  if (!cacheDoc) return null;
  return {
    cacheKey,
    activityKey,
    items: cacheDoc.items || [],
    fetchedAt: cacheDoc.fetchedAt,
    expiresAt: cacheDoc.expiresAt,
  };
}

export async function fetchAndCacheMeetingPoints({ category, subCategory, lat, lon, radiusMeters = 10000 }) {
  const rLat = roundCoord(lat, 4);
  const rLon = roundCoord(lon, 4);
  if (rLat === null || rLon === null) {
    throw new Error("Invalid lat/lon");
  }

  const activityKey = toOverpassActivityKey(category, subCategory);
  const cacheKey = buildCacheKey({ activityKey, lat: rLat, lon: rLon, radiusMeters });
  const now = new Date();
  const expiresAt = new Date(now.getTime() + THIRTY_DAYS_MS);

  const query = buildOverpassQuery({ lat: rLat, lon: rLon, radiusMeters, category, subCategory });
  const json = await callOverpass(query);
  const items = extractItems(json);

  await MeetingPointCache.updateOne(
    { cacheKey },
    {
      $set: {
        cacheKey,
        activityKey,
        center: { lat: rLat, lon: rLon },
        radiusMeters,
        items,
        fetchedAt: now,
        expiresAt,
      },
    },
    { upsert: true }
  );

  return { cacheKey, activityKey, items, fetchedAt: now, expiresAt };
}
