import db from "../config/db.js";

/**
 * Check if a feature is enabled for a user
 * Returns user-specific flag if exists, otherwise returns global flag
 */
export const checkUserFeature = async (userId, featureName) => {
	try {
		const result = await db.oneOrNone(
			`SELECT
				COALESCE(u.is_enabled, g.is_enabled) as is_enabled
			 FROM user_feature_access g
			 LEFT JOIN user_feature_access u
			   ON g.feature_name = u.feature_name AND u.user_id = $1
			 WHERE g.user_id IS NULL AND g.feature_name = $2`,
			[userId, featureName]
		);

		return result ? result.is_enabled : false;
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};
