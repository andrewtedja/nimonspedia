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
export const getAllUsers = async (search = "", page = 1, limit = 10) => {
	// Validate and sanitize params
	const validPage = Math.max(1, parseInt(page) || 1);
	const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
	const validSearch = search ? search.trim() : "";

	const { users, total } = await adminRepository.getAllUsers(
		validSearch,
		validPage,
		validLimit
	);

	// Calculate pagination metadata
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
