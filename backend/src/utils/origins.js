function parseCommaSeparated(value) {
	if (!value || typeof value !== "string") return [];
	return value
		.split(",")
		.map((s) => s.trim())
		.filter(Boolean);
}

export function getAllowedOrigins() {
	// Supports comma-separated origins:
	// CORS_ORIGIN=https://app.vercel.app,http://localhost:5173
	const fromEnv = parseCommaSeparated(process.env.CORS_ORIGIN);
	if (fromEnv.length) return fromEnv;

	// Reasonable local defaults (Vite + common dev ports)
	return ["http://localhost:5173", "http://localhost:3000"];
}

export function isOriginAllowed(origin, allowedOrigins) {
	if (!origin) return true;
	if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0) return false;
	if (allowedOrigins.includes("*")) return true;
	return allowedOrigins.includes(origin);
}
