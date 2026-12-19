import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
    console.error("Unexpected PostgreSQL pool error:", err);
});

/**
 * Execute a parameterized SQL query using the connection pool.
 */
export const query = (text, params = []) => pool.query(text, params);

/**
 * Run a callback inside a PostgreSQL transaction (BEGIN / COMMIT / ROLLBACK).
 */
export const withTransaction = async (callback) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await callback(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export const testConnection = async () => {
    const res = await pool.query("SELECT NOW() AS now");
    console.log("PostgreSQL connected at:", res.rows[0].now);
};

export default pool;
