import db from "../config/db.js";

/**
 * Find admin user by email
 */
export const findAdminByEmail = async (email) => {
	try {
		const user = await db.oneOrNone(
			`SELECT user_id, email, password, role, name, created_at
             FROM user_
             WHERE email = $1 AND role = 'ADMIN'`,
			[email]
		);
		return user;
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};

/**
 * Find admin user by ID
 */
export const findAdminById = async (userId) => {
	try {
		const user = await db.oneOrNone(
			`SELECT user_id, email, role, name, created_at
             FROM user_
             WHERE user_id = $1 AND role = 'ADMIN'`,
			[userId]
		);
		return user;
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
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
	try {
		const offset = (page - 1) * limit;
		const params = [];
		const conditions = [];

		if (search) {
			params.push(`%${search}%`);
			conditions.push(
				`(name ILIKE $${params.length} OR email ILIKE $${params.length})`
			);
		}

		if (role) {
			params.push(role);
			conditions.push(`role = $${params.length}`);
		}

		const whereClause =
			conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

		const countQuery = `SELECT COUNT(*) as total FROM user_ ${whereClause}`;
		const countResult = await db.one(countQuery, params);
		const total = parseInt(countResult.total);

		params.push(limit);
		params.push(offset);

		const usersQuery = `
			SELECT user_id, email, name, role, balance, created_at
			FROM user_
			${whereClause}
			ORDER BY created_at DESC
			LIMIT $${params.length - 1} OFFSET $${params.length}
		`;

		const users = await db.manyOrNone(usersQuery, params);

		return { users, total };
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};

/**
 * Get user feature flags by user ID
 * Returns user-specific flags if exist, otherwise falls back to global flags
 */
export const getUserFeatureFlags = async (userId) => {
	try {
		const flags = await db.manyOrNone(
			`SELECT
				COALESCE(u.feature_name, g.feature_name) as feature_name,
				COALESCE(u.is_enabled, g.is_enabled) as is_enabled,
				u.reason,
				COALESCE(u.updated_at, g.updated_at) as updated_at
			 FROM user_feature_access g
			 LEFT JOIN user_feature_access u
			   ON g.feature_name = u.feature_name AND u.user_id = $1
			 WHERE g.user_id IS NULL
			 ORDER BY feature_name`,
			[userId]
		);
		return flags;
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};

/**
 * Update user feature flags
 */
export const updateUserFeatureFlags = async (userId, flags) => {
	try {
		const updates = [];
		for (const flag of flags) {
			const result = await db.none(
				`INSERT INTO user_feature_access (user_id, feature_name, is_enabled, reason, updated_at)
				 VALUES ($1, $2, $3, $4, NOW())
				 ON CONFLICT (user_id, feature_name)
				 DO UPDATE SET is_enabled = $3, reason = $4, updated_at = NOW()`,
				[userId, flag.feature_name, flag.is_enabled, flag.reason || null]
			);
			updates.push(result);
		}
		return updates;
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};

/**
 * Get global feature flags (user_id IS NULL)
 */
export const getGlobalFeatureFlags = async () => {
	try {
		const flags = await db.manyOrNone(
			`SELECT feature_name, is_enabled, reason, updated_at
			 FROM user_feature_access
			 WHERE user_id IS NULL
			 ORDER BY feature_name`
		);
		return flags;
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};

/**
 * Update global feature flag (user_id IS NULL only)
 */
export const updateGlobalFeatureFlag = async (
	featureName,
	isEnabled,
	reason
) => {
	try {
		const result = await db.result(
			`UPDATE user_feature_access
			 SET is_enabled = $2, reason = $3, updated_at = NOW()
			 WHERE user_id IS NULL AND feature_name = $1`,
			[featureName, isEnabled, reason || "System default"]
		);

		if (result.rowCount === 0) {
			throw new Error(`Feature flag '${featureName}' not found`);
		}
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};
