import * as adminService from "../services/adminService.js";

/**
 * POST /api/node/admin/login
 * Admin login endpoint
 */
export const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		// Validate input
		if (!email || !password) {
			return res.status(400).json({
				success: false,
				message: "Email and password are required",
			});
		}

		// Attempt login
		const result = await adminService.login(email, password);

		// Success response
		return res.status(200).json({
			success: true,
			message: "Login successful",
			data: result,
		});
	} catch (error) {
		// Check if it's a validation error (wrong credentials)
		if (error.message === "Invalid email or password") {
			return res.status(400).json({
				success: false,
				message: error.message,
			});
		}

		// Server error
		console.error("Login error:", error);
		return res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};

/**
 * GET /api/node/admin/me
 * Get current admin info (protected route)
 */
export const getMe = async (req, res) => {
	try {
		// req.admin is set by authAdmin middleware
		return res.status(200).json({
			success: true,
			data: {
				user: req.admin,
			},
		});
	} catch (error) {
		console.error("Get admin info error:", error);
		return res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};

/**
 * POST /api/node/admin/logout
 * Logout (for localStorage, just a placeholder)
 * Actual logout happens on frontend by removing token
 */
export const logout = async (req, res) => {
	return res.status(200).json({
		success: true,
		message: "Logout successful",
	});
};

/**
 * GET /api/node/admin/users
 * Get all users with search and pagination (protected route)
 */
export const getAllUsers = async (req, res) => {
	try {
		const { search = "", role = "", page = 1, limit = 10 } = req.query;

		const result = await adminService.getAllUsers(search, role, page, limit);

		return res.status(200).json({
			success: true,
			data: result,
		});
	} catch (error) {
		console.error("Get users error:", error);
		return res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};

/**
 * GET /api/node/admin/users/:id/flags
 * Get user feature flags (protected route)
 */
export const getUserFeatureFlags = async (req, res) => {
	try {
		const userId = parseInt(req.params.id);

		if (!userId || isNaN(userId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid user ID",
			});
		}

		const flags = await adminService.getUserFeatureFlags(userId);

		return res.status(200).json({
			success: true,
			data: flags,
		});
	} catch (error) {
		console.error("Get user flags error:", error);
		return res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};

/**
 * PUT /api/node/admin/users/:id/flags
 * Update user feature flags (protected route)
 */
export const updateUserFeatureFlags = async (req, res) => {
	try {
		const userId = parseInt(req.params.id);
		const { flags } = req.body;

		if (!userId || isNaN(userId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid user ID",
			});
		}

		if (!Array.isArray(flags) || flags.length === 0) {
			return res.status(400).json({
				success: false,
				message: "Flags must be a non-empty array",
			});
		}

		const updatedFlags = await adminService.updateUserFeatureFlags(
			userId,
			flags
		);

		return res.status(200).json({
			success: true,
			message: "User feature flags updated successfully",
			data: updatedFlags,
		});
	} catch (error) {
		console.error("Update user flags error:", error);

		if (
			error.message.includes("Invalid feature name") ||
			error.message.includes("must be a boolean") ||
			error.message.includes("Reason must be")
		) {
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

/**
 * GET /api/node/admin/global-flags
 * Get global feature flags (protected route)
 */
export const getGlobalFeatureFlags = async (req, res) => {
	try {
		const flags = await adminService.getGlobalFeatureFlags();

		return res.status(200).json({
			success: true,
			data: flags,
		});
	} catch (error) {
		console.error("Get global flags error:", error);
		return res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};

/**
 * PATCH /api/node/admin/global-flags/:featureName
 * Update global feature flag (protected route)
 */
export const updateGlobalFeatureFlag = async (req, res) => {
	try {
		const { featureName } = req.params;
		const { is_enabled, reason } = req.body;

		if (typeof is_enabled !== "boolean") {
			return res.status(400).json({
				success: false,
				message: "is_enabled must be a boolean",
			});
		}

		if (!is_enabled && (!reason || reason.trim().length < 20)) {
			return res.status(400).json({
				success: false,
				message:
					"Reason must be at least 20 characters when disabling a feature",
			});
		}

		const updatedFlags = await adminService.updateGlobalFeatureFlag(
			featureName,
			is_enabled,
			reason
		);

		return res.status(200).json({
			success: true,
			message: "Global feature flag updated successfully",
			data: updatedFlags,
		});
	} catch (error) {
		console.error("Update global flag error:", error);

		if (
			error.message.includes("Invalid feature name") ||
			error.message.includes("must be a boolean") ||
			error.message.includes("Reason must be")
		) {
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
