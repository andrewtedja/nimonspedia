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
