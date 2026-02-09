
import React, { useEffect, useMemo } from "react";
import { Circle, CircleMarker, MapContainer, Marker, Popup, Polyline, TileLayer, useMap } from "react-leaflet";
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

function FitBounds({ points, myPos, previewPos }) {
	const map = useMap();

	useEffect(() => {
		const latLngs = [];
		if (Array.isArray(myPos)) latLngs.push(L.latLng(myPos[0], myPos[1]));
		if (Array.isArray(previewPos)) latLngs.push(L.latLng(previewPos[0], previewPos[1]));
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
	}, [map, points, myPos, previewPos]);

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

export default function MapView({
	className = "",
	groups = [],
	myLocation = null,
	preview = null,
	routes = [],
	meetingPoints = [],
}) {
	const points = useMemo(() => {
		if (!Array.isArray(groups)) return [];
		return groups
			.map((g) => ({
				group: g,
				pos: toLatLngFromGeoJson(g?.location),
			}))
			.filter((x) => Array.isArray(x.pos));
	}, [groups]);

	const previewPos = useMemo(() => {
		if (!preview || typeof preview !== "object") return null;
		const lat = Number(preview.lat);
		const lon = Number(preview.lon);
		if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
		return [lat, lon];
	}, [preview]);

	const previewRadiusMeters = useMemo(() => {
		if (!preview || typeof preview !== "object") return null;
		const r = Number(preview.radiusMeters);
		if (!Number.isFinite(r) || r <= 0) return null;
		return r;
	}, [preview]);

	const myPos = useMemo(() => toLatLngFromGeoJson(myLocation), [myLocation]);

	const routeLatLngs = useMemo(() => {
		if (!Array.isArray(routes)) return [];
		return routes
			.map((r) => ({
				id: r?.id || r?.groupId || r?.key || JSON.stringify(r?.latLngs || []),
				latLngs: Array.isArray(r?.latLngs) ? r.latLngs : [],
			}))
			.filter((r) => Array.isArray(r.latLngs) && r.latLngs.length > 1);
	}, [routes]);

	const meetingPointPositions = useMemo(() => {
		if (!Array.isArray(meetingPoints)) return [];
		return meetingPoints
			.map((p) => {
				const lat = Number(p?.lat);
				const lon = Number(p?.lon);
				if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
				return {
					id: `${p?.osmType || "mp"}:${p?.osmId || ""}:${lat}:${lon}`,
					name: p?.name || "Meeting point",
					pos: [lat, lon],
				};
			})
			.filter(Boolean);
	}, [meetingPoints]);

	const mapDefaults = useMemo(() => {
		// Start somewhere sensible; will be improved in later step (fit bounds)
		if (Array.isArray(myPos)) {
			return { center: myPos, zoom: 12 };
		}
		if (Array.isArray(previewPos)) {
			return { center: previewPos, zoom: 12 };
		}
		if (points.length > 0) {
			return { center: points[0].pos, zoom: 12 };
		}
		return { center: [20, 0], zoom: 2 };
	}, [points, myPos, previewPos]);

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

				{Array.isArray(previewPos) ? (
					<>
						{previewRadiusMeters ? (
							<Circle
								center={previewPos}
								radius={Math.max(10, previewRadiusMeters)}
								pathOptions={{
									color: "#2563eb",
									weight: 2,
									opacity: 0.55,
									fillColor: "#60a5fa",
									fillOpacity: 0.10,
								}}
							/>
						) : null}

						<CircleMarker
							center={previewPos}
							radius={9}
							pathOptions={{
								color: "#ffffff",
								weight: 3,
								fillColor: "#2563eb",
								fillOpacity: 0.95,
							}}
						>
							<Popup>
								<div className="space-y-1">
									<div className="font-semibold">Group location preview</div>
									<div className="text-xs text-slate-600">
										{previewRadiusMeters
											? `Radius: ${(previewRadiusMeters / 1000).toFixed(2)} km`
											: "Set a radius to preview coverage"}
									</div>
									<div className="text-[11px] text-slate-500">
										{previewPos[0].toFixed(5)}, {previewPos[1].toFixed(5)}
									</div>
								</div>
							</Popup>
						</CircleMarker>
					</>
				) : null}

				{points.map(({ group, pos }) => (
					<React.Fragment key={group?.id || group?._id || group?.name || String(pos)}>
						{Number.isFinite(Number(group?.radius)) ? (
							<Circle
								center={pos}
								radius={Math.max(10, Number(group.radius))}
								pathOptions={{
									color: "#22c55e",
									weight: 1,
									opacity: 0.35,
									fillColor: "#22c55e",
									fillOpacity: 0.06,
								}}
							/>
						) : null}

						<Marker position={pos} icon={greenGroupPinIcon}>
							<Popup>
								<div className="space-y-1">
									<div className="font-semibold text-slate-900">{group?.name || "Nearby group"}</div>
									<div className="text-xs text-slate-600">
										{group?.category ? String(group.category) : "Suggested near you"}
									</div>
									{Number.isFinite(Number(group?.radius)) ? (
										<div className="text-[11px] text-slate-500">
											Radius: {(Number(group.radius) / 1000).toFixed(2)} km
										</div>
									) : null}
								</div>
							</Popup>
						</Marker>
					</React.Fragment>
				))}

				{routeLatLngs.map((r) => (
					<Polyline
						key={r.id}
						positions={r.latLngs}
						pathOptions={{ color: "#2563eb", weight: 4, opacity: 0.8 }}
					/>
				))}

				{meetingPointPositions.map((p) => (
					<CircleMarker
						key={p.id}
						center={p.pos}
						radius={7}
						pathOptions={{
							color: "#ffffff",
							weight: 2,
							fillColor: "#f59e0b",
							fillOpacity: 0.95,
						}}
					>
						<Popup>
							<div className="space-y-1">
								<div className="font-semibold text-slate-900">{p.name}</div>
								<div className="text-xs text-slate-600">Suggested meeting point</div>
							</div>
						</Popup>
					</CircleMarker>
				))}

				<FitBounds points={points} myPos={myPos} previewPos={previewPos} />
			</MapContainer>
		</div>
	);
}
