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
export const getAllUsers = async (search = "", page = 1, limit = 10) => {
	try {
		const offset = (page - 1) * limit;

		// SEARCH
		const searchCondition = search
			? `WHERE (name ILIKE $1 OR email ILIKE $1)`
			: "";
		const searchParam = search ? `%${search}%` : null;

		// Total Count
		const countQuery = `
			SELECT COUNT(*) as total
			FROM user_
			${searchCondition}
		`;
		const countResult = search
			? await db.one(countQuery, [searchParam])
			: await db.one(countQuery);
		const total = parseInt(countResult.total);

		// GET Paginated Users
		const usersQuery = `
			SELECT user_id, email, name, role, balance, created_at
			FROM user_
			${searchCondition}
			ORDER BY created_at DESC
			LIMIT $${search ? 2 : 1} OFFSET $${search ? 3 : 2}
		`;

		const users = search
			? await db.manyOrNone(usersQuery, [searchParam, limit, offset])
			: await db.manyOrNone(usersQuery, [limit, offset]);

		return { users, total };
	} catch (error) {
		throw new Error(`Database error: ${error.message}`);
	}
};
