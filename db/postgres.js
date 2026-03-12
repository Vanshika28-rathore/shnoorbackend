import pkg from "pg";
const { Pool } = pkg;
import "dotenv/config";

const dbConfig = process.env.DATABASE_URL
  ? {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  }
  : {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: false // Local postgres usually doesn't need SSL
  };

const pool = new Pool(dbConfig);

// Test connection and handle SSL fallback
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export default pool;
