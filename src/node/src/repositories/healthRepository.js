import db from '../config/db.js';

export const checkDatabaseConnection = async () => {
    return await db.one('SELECT 1 as status');
};