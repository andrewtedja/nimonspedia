import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as adminRepository from "../repositories/adminRepository.js";

/**
 * Admin login - verify credentials and generate JWT
 */
export const login = async (email, password) => {
	// verify credentials by email
	const admin = await adminRepository.findAdminByEmail(email);

	if (!admin) {
		throw new Error("Invalid email or password");
	}

	const isPasswordValid = await bcrypt.compare(password, admin.password);

	if (!isPasswordValid) {
		throw new Error("Invalid email or password");
	}

	// generate JWT token
	const token = jwt.sign(
		{
			user_id: admin.user_id,
			email: admin.email,
			role: admin.role,
			name: admin.name,
		},
		process.env.JWT_SECRET,
		{
			expiresIn: process.env.JWT_EXPIRES_IN || "1h",
		}
	);

	// console.log("token: ", token);

	// return token and user info
	return {
		token,
		user: {
			user_id: admin.user_id,
			email: admin.email,
			name: admin.name,
			role: admin.role,
		},
	};
};

/**
 * Verify if admin exists by ID (for token refresh, etc.)
 */
export const getAdminById = async (userId) => {
	const admin = await adminRepository.findAdminById(userId);

	if (!admin) {
		throw new Error("Admin not found");
	}

	return {
		user_id: admin.user_id,
		email: admin.email,
		name: admin.name,
		role: admin.role,
	};
};

/**
 * Get all users with search and pagination
 */
export const getAllUsers = async (
	search = "",
	role = "",
	page = 1,
	limit = 10
) => {
	const validPage = Math.max(1, parseInt(page) || 1);
	const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
	const validSearch = search ? search.trim() : "";
	const validRole = role ? role.trim().toUpperCase() : "";

	const { users, total } = await adminRepository.getAllUsers(
		validSearch,
		validRole,
		validPage,
		validLimit
	);

	const totalPages = Math.ceil(total / validLimit);

	return {
		users,
		pagination: {
			page: validPage,
			limit: validLimit,
			total,
			totalPages,
			hasNext: validPage < totalPages,
			hasPrev: validPage > 1,
		},
	};
};

/**
 * Get user feature flags
 */
export const getUserFeatureFlags = async (userId) => {
	const flags = await adminRepository.getUserFeatureFlags(userId);
	return flags;
};

/**
 * Update user feature flags
 */
export const updateUserFeatureFlags = async (userId, flags) => {
	const validFlags = ["checkout_enabled", "chat_enabled", "auction_enabled"];

	for (const flag of flags) {
		if (!validFlags.includes(flag.feature_name)) {
			throw new Error(`Invalid feature name: ${flag.feature_name}`);
		}

		if (typeof flag.is_enabled !== "boolean") {
			throw new Error(`is_enabled must be a boolean for ${flag.feature_name}`);
		}

		if (!flag.is_enabled && (!flag.reason || flag.reason.trim().length < 10)) {
			throw new Error(
				`Reason must be at least 10 characters when disabling ${flag.feature_name}`
			);
		}
	}

	await adminRepository.updateUserFeatureFlags(userId, flags);

	const updatedFlags = await adminRepository.getUserFeatureFlags(userId);
	return updatedFlags;
};

/**
 * Get global feature flags
 */
export const getGlobalFeatureFlags = async () => {
	const flags = await adminRepository.getGlobalFeatureFlags();
	return flags;
};

/**
 * Update global feature flag
 */
export const updateGlobalFeatureFlag = async (
	featureName,
	isEnabled,
	reason
) => {
	const validFlags = ["checkout_enabled", "chat_enabled", "auction_enabled"];

	if (!validFlags.includes(featureName)) {
		throw new Error(`Invalid feature name: ${featureName}`);
	}

	if (typeof isEnabled !== "boolean") {
		throw new Error("is_enabled must be a boolean");
	}

	if (!isEnabled && (!reason || reason.trim().length < 20)) {
		throw new Error(
			"Reason must be at least 20 characters when disabling a feature"
		);
	}

	await adminRepository.updateGlobalFeatureFlag(featureName, isEnabled, reason);

	const updatedFlags = await adminRepository.getGlobalFeatureFlags();
	return updatedFlags;
};
