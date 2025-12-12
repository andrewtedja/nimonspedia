import { validateSession } from "../utils/sessionValidation.js";
import { AppError } from "../utils/AppError.js";

export const requirePhpSessionHTTP = async (req, res, next) => {
    try {
        console.log(req.cookies);
        const sessionId = req.cookies.PHPSESSID;

        if (!sessionId) {
            next(new AppError("no session cookie found", 401));
        }

        const sessionData = await validateSession(sessionId);

        if (!sessionData) {
            next(new AppError("invalid session cookie", 401));
        }

        req.user = {
            id: sessionData.user_id,
            role: sessionData.role
        };

        next();
    } catch (error) {
        console.error('Session validation error:', error);
        next(new AppError("session validation error", 500));
    }
};

export const requirePhpSessionSocket = async (socket, next) => {
    try {

        const sessionId = socket.request.cookies.PHPSESSID;

        if (!sessionId) {
            return next(new Error('no session cookie'));
        }

        const sessionData = await validateSession(sessionId);

        if (!sessionData) {
            return next(new Error('session expired or invalid'));
        }

        socket.user = {
            id: sessionData.user_id,
            role: sessionData.role
        };

        console.log(`Socket Auth Success: User ${socket.user.id} (${socket.user.role})`);

        next();

    } catch (error) {
        console.error('Session validation error:', error);
        next(new AppError("session validation error", 500));
    }
};