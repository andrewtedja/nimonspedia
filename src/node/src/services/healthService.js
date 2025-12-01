import * as healthRepository from '../repositories/healthRepository.js';

export const getSystemHealth = async () => {
    try {
        const dbStatus = await healthRepository.checkDatabaseConnection();
        return {
            server: 'UP',
            database: dbStatus ? 'UP' : 'DOWN',
            timestamp: new Date()
        };
    } catch (error) {
        throw new Error('Database service unavailable');
    }
};

