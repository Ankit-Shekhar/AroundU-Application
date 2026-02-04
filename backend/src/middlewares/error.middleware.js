import { ApiError } from "../utils/ApiErrors.js";

export function notFoundHandler(req, res) {
	return res.status(404).json({
		success: false,
		message: `Route not found: ${req.method} ${req.originalUrl}`,
	});
}

export function errorHandler(err, req, res, next) {
	// eslint-disable-next-line no-unused-vars
	const _next = next;

	const isProd = process.env.NODE_ENV === "production";

	const statusCode = Number(err?.statusCode) || 500;
	const message = err?.message || "Internal Server Error";
	const errors = Array.isArray(err?.errors) ? err.errors : [];

	const payload = {
		success: false,
		message,
		errors,
	};

	if (!isProd && err?.stack) payload.stack = err.stack;
	if (err instanceof ApiError && err?.data !== undefined) payload.data = err.data;

	return res.status(statusCode).json(payload);
}
