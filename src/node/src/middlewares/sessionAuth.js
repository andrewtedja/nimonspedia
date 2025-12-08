import redisClient from '../config/redis.js';
import { unserialize } from 'php-serialize'

export const requirePhpSession = async (req, res, next) => {
    try {
        console.log(req.cookies);
        const sessionId = req.cookies.PHPSESSID;

        if (!sessionId) {
            return res.status(401).json({
                success: false,
                message: 'No session cookie found'
            });
        }

        const key = `PHPREDIS_SESSION:${sessionId}`;
        console.log(key);
        const rawSessionData = await redisClient.get(key);
        console.log("babi");
        console.log(rawSessionData);

        if (!rawSessionData) {
            return res.status(401).json({
                success: false,
                message: 'Session expired or invalid'
            });
        }

        const sessionData = unserialize(rawSessionData);
        console.log(sessionData);

        console.log('Decoded PHP Session:', sessionData);

        req.user = {
            id: sessionData.user_id,
            role: sessionData.role
        };

        next();
    } catch (error) {
        console.error('Session validation error:', error);
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};

export const verifyPhpSession = async (socket, next) => {
    try {

        const sessionId = socket.request.cookies.PHPSESSID;

        if (!sessionId) {
            return next(new Error('Authentication error: No session cookie'));
        }

        const key = `PHPREDIS_SESSION:${sessionId}`;
        const rawSessionData = await redisClient.get(key);

        if (!rawSessionData) {
            return next(new Error('Authentication error: Session expired or invalid'));
        }

        const sessionData = unserialize(rawSessionData);

        socket.user = {
            id: sessionData.user_id,
            role: sessionData.role
        };

        console.log(`Socket Auth Success: User ${socket.user.id} (${socket.user.role})`);

        next();

    } catch (error) {
        console.error('Socket Auth Error:', error);
        next(new Error('Internal Server Error'));
    }
};