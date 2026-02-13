import React, { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

const matchPinSvg = `
<svg width="30" height="46" viewBox="0 0 30 46" xmlns="http://www.w3.org/2000/svg">
  <path d="M15 45C15 45 28 28.5 28 16C28 7.611 21.389 1 13 1C4.611 1 -2 7.611 -2 16C-2 28.5 15 45 15 45Z" fill="#0ea5e9" stroke="#ffffff" stroke-width="2"/>
  <circle cx="13" cy="16" r="6" fill="#ffffff" fill-opacity="0.95"/>
</svg>
`.trim();

const matchPinIcon = new L.Icon({
  iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(matchPinSvg)}`,
  iconSize: [30, 46],
  iconAnchor: [15, 45],
  popupAnchor: [0, -40],
});

function toLatLng(location) {
  const coords = location?.coordinates;
  if (!Array.isArray(coords) || coords.length !== 2) return null;
  const lon = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return [lat, lon];
}

function FitBounds({ points, myPos }) {
  const map = useMap();

  useEffect(() => {
    const latLngs = [];
    if (Array.isArray(myPos)) latLngs.push(L.latLng(myPos[0], myPos[1]));
    for (const point of points || []) {
      if (Array.isArray(point?.pos)) latLngs.push(L.latLng(point.pos[0], point.pos[1]));
    }

    if (latLngs.length === 0) return;
    if (latLngs.length === 1) {
      map.setView(latLngs[0], 13, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(latLngs);
    map.fitBounds(bounds, {
      padding: [32, 32],
      maxZoom: 14,
      animate: true,
    });
  }, [map, points, myPos]);

  return null;
}

export default function MatchmakingMap({ className = "", myLocation = null, users = [] }) {
  const myPos = useMemo(() => toLatLng(myLocation), [myLocation]);
  const markers = useMemo(() => {
    if (!Array.isArray(users)) return [];
    return users
      .map((user) => {
        const pos = toLatLng(user.location);
        if (!pos) return null;
        return {
          key: String(user.userId || user.id || user.name || pos.join("-")),
          pos,
          label: user.name,
        };
      })
      .filter(Boolean);
  }, [users]);

  const mapDefaults = useMemo(() => {
    if (myPos) {
      return { center: myPos, zoom: 13 };
    }
    if (markers.length > 0) {
      return { center: markers[0].pos, zoom: 13 };
    }
    return { center: [20, 0], zoom: 2 };
  }, [markers, myPos]);

  return (
    <div
      className={
        "relative w-full h-[360px] rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden " +
        className
      }
    >
      <MapContainer
        center={mapDefaults.center}
        zoom={mapDefaults.zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {Array.isArray(myPos) ? (
          <CircleMarker
            center={myPos}
            radius={11}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#0284c7",
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <div className="space-y-1 text-sm">
                <div className="font-semibold">You</div>
                <div className="text-slate-500">
                  {myPos[0].toFixed(5)}, {myPos[1].toFixed(5)}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ) : null}

        {markers.map((marker) => (
          <Marker key={marker.key} position={marker.pos} icon={matchPinIcon}>
            <Popup>
              <div className="space-y-1 text-sm">
                <div className="font-semibold">{marker.label || "Match"}</div>
                <div className="text-slate-500">
                  {marker.pos[0].toFixed(5)}, {marker.pos[1].toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        <FitBounds points={markers} myPos={myPos} />
      </MapContainer>
    </div>
  );
}
