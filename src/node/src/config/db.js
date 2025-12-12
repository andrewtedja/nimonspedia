import pgPromise from 'pg-promise';
import dotenv from 'dotenv';

dotenv.config();

const pgp = pgPromise({
});

const config = {
    host: process.env.DB_HOST || 'db',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 10 // max conn pool
};

const db = pgp(config);

db.connect()
    .then(obj => {
        console.log('Database Connected');
        obj.done();
        return db.none("SET TIME ZONE 'UTC';");
    })
    .catch(error => {
        console.error('Database Connection Error:', error.message || error);
    });

export default db;