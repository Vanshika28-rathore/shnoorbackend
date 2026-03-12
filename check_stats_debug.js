import pool from "./db/postgres.js";

async function checkCounts() {
    try {
        const uResult = await pool.query("SELECT role, COUNT(*) FROM users GROUP BY role");
        console.log("Users by role:", uResult.rows);

        const cResult = await pool.query("SELECT COUNT(*) FROM courses");
        console.log("Total courses:", cResult.rows[0].count);

        const pResult = await pool.query("SELECT COUNT(*) FROM courses WHERE status = 'pending'");
        console.log("Pending courses:", pResult.rows[0].count);

    } catch (err) {
        console.error("❌ Stats query failed:", err.message);
    } finally {
        process.exit();
    }
}

checkCounts();
