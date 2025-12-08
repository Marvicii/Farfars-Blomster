import 'dotenv/config';
import pkg from 'pg';

const { Pool } = pkg;

const pool = new Pool({
    host: process.env.PGHOST,
    port: process.env.PGPORT,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,
});

export async function connectToDatabase() {
    try {
        if (process.env.PGHOST == null || process.env.PGHOST == "localhost"){
            console.log("Connecting to local Postgres database...");
            await pool.connect();
            console.log('Connected to local Postgres database');
            return;
        }else{
            console.log("Connecting to remote Postgres database...");
            await pool.connect();
            console.log('Connected to remote Postgres database');
            return;
        }
    } catch (err) {
        console.error('Failed to connect to database:', err);
        process.exit(1);
    }
}

export async function disconnectFromDatabase() {
    await pool.end();
    console.log('Disconnected from database');
}

export { pool };
