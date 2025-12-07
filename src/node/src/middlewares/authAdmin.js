import jwt from "jsonwebtoken";
/**
 * Middleware to verify admin JWT token from Authorization header
 * Token is sent from React frontend (stored in localStorage)
 * Protected routes only
 */
export const authAdmin = async (req, res, next) => {
	try {
		const authHeader = req.headers.authorization;

		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			return res.status(401).json({
				success: false,
				message: "No authentication token (bearer) provided",
			});
		}

		const token = authHeader.substring(7);
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		if (decoded.role !== "ADMIN") {
			return res.status(403).json({
				success: false,
				message: "Access denied. Admin role required.",
			});
		}

		// Attach admin info to request object for use in route handlers
		req.admin = {
			user_id: decoded.user_id,
			email: decoded.email,
			role: decoded.role,
			name: decoded.name,
		};

		// continue to actual route handler
		next();
	} catch (error) {
		// Token expired, invalid signature, or malformed
		if (error.name === "TokenExpiredError") {
			return res.status(401).json({
				success: false,
				message: "Token expired. Please login again.",
				code: "TOKEN_EXPIRED",
			});
		}

		if (error.name === "JsonWebTokenError") {
			return res.status(401).json({
				success: false,
				message: "Invalid token",
				code: "TOKEN_INVALID",
			});
		}

		// Other errors
		return res.status(500).json({
			success: false,
			message: "Authentication error",
		});
	}
};
