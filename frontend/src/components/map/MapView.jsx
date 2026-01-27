
import React, { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

const greenPinSvg = `
<svg width="32" height="48" viewBox="0 0 32 48" xmlns="http://www.w3.org/2000/svg">
  <path d="M16 47C16 47 30 29.1 30 16C30 7.163 23.837 1 16 1C8.163 1 2 7.163 2 16C2 29.1 16 47 16 47Z" fill="#16a34a" stroke="#ffffff" stroke-width="2"/>
  <circle cx="16" cy="16" r="6" fill="#ffffff" fill-opacity="0.95"/>
</svg>
`.trim();

const greenGroupPinIcon = new L.Icon({
	iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(greenPinSvg)}`,
	iconSize: [32, 48],
	iconAnchor: [16, 47],
	popupAnchor: [0, -42],
});

function FitBounds({ points, myPos }) {
	const map = useMap();

	useEffect(() => {
		const latLngs = [];
		if (Array.isArray(myPos)) latLngs.push(L.latLng(myPos[0], myPos[1]));
		for (const p of points || []) {
			if (Array.isArray(p?.pos)) latLngs.push(L.latLng(p.pos[0], p.pos[1]));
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



function toLatLngFromGeoJson(location) {
	const coords = location?.coordinates;
	if (!Array.isArray(coords) || coords.length !== 2) return null;
	const lon = Number(coords[0]);
	const lat = Number(coords[1]);
	if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
	return [lat, lon];
}

export default function MapView({ className = "", groups = [], myLocation = null }) {
	const points = useMemo(() => {
		if (!Array.isArray(groups)) return [];
		return groups
			.map((g) => ({
				group: g,
				pos: toLatLngFromGeoJson(g?.location),
			}))
			.filter((x) => Array.isArray(x.pos));
	}, [groups]);

	const myPos = useMemo(() => toLatLngFromGeoJson(myLocation), [myLocation]);

	const mapDefaults = useMemo(() => {
		// Start somewhere sensible; will be improved in later step (fit bounds)
		if (Array.isArray(myPos)) {
			return { center: myPos, zoom: 12 };
		}
		if (points.length > 0) {
			return { center: points[0].pos, zoom: 12 };
		}
		return { center: [20, 0], zoom: 2 };
	}, [points, myPos]);

	return (
		<div
			className={
				"relative w-full h-[320px] md:h-[360px] rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden " +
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
						radius={10}
						pathOptions={{
							color: "#ffffff",
							weight: 3,
							fillColor: "#2563eb",
							fillOpacity: 0.95,
						}}
					>
						<Popup>
							<div className="space-y-1">
								<div className="font-semibold">You</div>
								<div className="text-xs text-slate-600">Last saved location</div>
								<div className="text-[11px] text-slate-500">
									{myPos[0].toFixed(5)}, {myPos[1].toFixed(5)}
								</div>
							</div>
						</Popup>
					</CircleMarker>
				) : null}

				{points.map(({ group, pos }) => (
					<Marker
						key={group?.id || group?._id || group?.name || String(pos)}
						position={pos}
						icon={greenGroupPinIcon}
					>
						<Popup>
							<div className="space-y-1">
								<div className="font-semibold text-slate-900">{group?.name || "Nearby group"}</div>
								<div className="text-xs text-slate-600">
									{group?.category ? String(group.category) : "Suggested near you"}
								</div>
							</div>
						</Popup>
					</Marker>
				))}

				<FitBounds points={points} myPos={myPos} />
			</MapContainer>
		</div>
	);
}
