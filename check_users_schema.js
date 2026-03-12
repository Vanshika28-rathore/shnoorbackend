import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";
dotenv.config();

async function checkUsersSchema() {
    const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'shnoor_db',
        user: process.env.DB_USER || 'postgres',
        password: String(process.env.DB_PASSWORD || ""),
    });

    try {
        const res = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'users';
        `);
        console.log("--- USERS SCHEMA ---");
        console.table(res.rows);
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

checkUsersSchema();
