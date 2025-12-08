import * as featureRepository from "../repositories/featureRepository.js";

/**
 * Check if a feature is enabled for a user
 * Returns { is_enabled, reason, blocked_by }
 */
export const checkUserFeature = async (userId, featureName) => {
	const validFlags = ['checkout_enabled', 'chat_enabled', 'auction_enabled'];

	if (!validFlags.includes(featureName)) {
		throw new Error(`Invalid feature name: ${featureName}`);
	}

	const result = await featureRepository.checkUserFeature(userId, featureName);
	return result;
};
