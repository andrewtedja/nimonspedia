import db from "../config/db.js";

/**
 * Global flag yang kill switch, jadi user bakal cek global dl
 * Kalo global enabled, baru check user specific flag
 * Returns { is_enabled: boolean, reason: string|null, blocked_by: 'global'|'user'|null }
 */
export const checkUserFeature = async (userId, featureName) => {
	try {
		const result = await db.oneOrNone(
			`SELECT
				g.is_enabled as global_enabled,
				g.reason as global_reason,
				COALESCE(u.is_enabled, true) as user_enabled,
				u.reason as user_reason
			 FROM user_feature_access g
			 LEFT JOIN user_feature_access u
			   ON g.feature_name = u.feature_name AND u.user_id = $1
			 WHERE g.user_id IS NULL AND g.feature_name = $2`,
			[userId, featureName]
		);

		if (!result) {
			return { is_enabled: false, reason: null, blocked_by: null };
		}

		// Global disabled = everyone blocked
		if (!result.global_enabled) {
			return {
				is_enabled: false,
				reason: result.global_reason,
				blocked_by: "global",
			};
		}

		// Global enabled = check user flag
		if (!result.user_enabled) {
			return {
				is_enabled: false,
				reason: result.user_reason,
				blocked_by: "user",
			};
		}

		return { is_enabled: true, reason: null, blocked_by: null };
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};
