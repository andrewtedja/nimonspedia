import * as featureService from "../services/featureService.js";

/**
 * GET /api/node/features/check/:userId/:featureName
 * Check if a feature is enabled for a user
 */
export const checkUserFeature = async (req, res) => {
	try {
		const userId = parseInt(req.params.userId);
		const { featureName } = req.params;

		if (!userId || isNaN(userId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid user ID",
			});
		}

		const isEnabled = await featureService.checkUserFeature(userId, featureName);

		return res.status(200).json({
			success: true,
			data: {
				user_id: userId,
				feature_name: featureName,
				is_enabled: isEnabled,
			},
		});
	} catch (error) {
		console.error("Check user feature error:", error);

		if (error.message.includes("Invalid feature name")) {
			return res.status(400).json({
				success: false,
				message: error.message,
			});
		}

		return res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};
