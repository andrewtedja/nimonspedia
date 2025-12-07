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
		const { search = "", page = 1, limit = 10 } = req.query;

		const result = await adminService.getAllUsers(search, page, limit);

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
