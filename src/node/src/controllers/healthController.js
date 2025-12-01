import * as healthService from '../services/healthService.js';

export const checkHealth = async (req, res, next) => {
    try {
        const healthData = await healthService.getSystemHealth();

        res.status(200).json({
            success: true,
            message: 'Node.js server is healthy',
            data: healthData
        });
    } catch (error) {
        next(error);
    }
};