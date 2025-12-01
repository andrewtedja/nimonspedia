import db from '../config/db.js';
import User from '../models/User.js';

export const findAll = async () => {
    const rawRows = await db.any('SELECT * FROM user_');

    return User.collection(rawRows);
};

export const findById = async (id) => {
    const rawRow = await db.oneOrNone('SELECT * FROM user_ WHERE user_id = $1', [id]);

    return User.hydrate(rawRow);
};

export const findByEmail = async (email) => {
    const rawRow = await db.oneOrNone('SELECT * FROM user_ WHERE email = $1', [email]);
    return User.hydrate(rawRow);
};