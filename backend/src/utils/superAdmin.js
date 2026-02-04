import bcrypt from "bcrypt";
import { User } from "../models/user.model.js";

function normalizeEmail(value) {
	return String(value || "").trim().toLowerCase();
}

export function getSuperAdminConfig() {
	const email = normalizeEmail(process.env.SUPER_ADMIN_EMAIL);
	const password = String(process.env.SUPER_ADMIN_PASSWORD || "");
	return {
		enabled: Boolean(email && password),
		email,
		password,
	};
}

export function isSuperAdmin(user) {
	return user?.role === "superAdmin";
}

export async function ensureSuperAdminUser() {
	const { enabled, email, password } = getSuperAdminConfig();
	if (!enabled) {
		// Keep server running even if env vars are missing.
		// Super-admin functionality will simply be disabled.
		console.warn(
			"[superAdmin] SUPER_ADMIN_EMAIL/PASSWORD not set; super-admin disabled"
		);
		return null;
	}

	let user = await User.findOne({ email });

	if (!user) {
		user = await User.create({
			name: "Super Admin",
			email,
			password,
			role: "superAdmin",
			avatar: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
			interests: [],
			location: { type: "Point", coordinates: [0, 0] },
		});
		console.log(`[superAdmin] created user email=${email}`);
		return user;
	}

	let shouldSave = false;
	if (user.role !== "superAdmin") {
		user.role = "superAdmin";
		shouldSave = true;
	}

	// Ensure password matches the env var; if it doesn't, reset it.
	let matches = false;
	try {
		matches = await bcrypt.compare(password, user.password);
	} catch (_) {
		matches = false;
	}
	if (!matches) {
		user.password = password;
		shouldSave = true;
	}

	if (shouldSave) {
		await user.save({ validateBeforeSave: false });
		console.log(`[superAdmin] ensured role/password email=${email}`);
	}

	return user;
}
