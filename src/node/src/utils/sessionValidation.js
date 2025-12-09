import redisClient from '../config/redis.js';
import { unserialize } from 'php-serialize'

export const validateSession = async (sessionId) => {
    const key = `PHPREDIS_SESSION:${sessionId}`;
    console.log(key);

    const rawSessionData = await redisClient.get(key);
    console.log("babi");
    console.log(rawSessionData);

    if (!rawSessionData) {
        return null;
    }

    const sessionData = unserialize(rawSessionData);
    console.log('Decoded PHP Session:', sessionData);

    return sessionData;
}