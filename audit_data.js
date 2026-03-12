import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";
dotenv.config();

async function auditViolations() {
    const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'shnoor_db',
        user: process.env.DB_USER || 'postgres',
        password: String(process.env.DB_PASSWORD || ""),
    });

    try {
        console.log("--- AUDIT START ---");

        const vCount = await pool.query("SELECT COUNT(*) FROM exam_violations");
        console.log(`Total Violations in DB: ${vCount.rows[0].count}`);

        const sampleV = await pool.query("SELECT * FROM exam_violations LIMIT 5");
        console.log("\nSample Violations:");
        console.table(sampleV.rows);

        const roles = await pool.query("SELECT DISTINCT role FROM users");
        console.log("\nDistinct Roles in Users Table:");
        console.table(roles.rows);

        const studentCount = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'student'");
        console.log(`\nUsers with role 'student' (lowercase): ${studentCount.rows[0].count}`);

        const studentCountCap = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'STUDENT'");
        console.log(`Users with role 'STUDENT' (uppercase): ${studentCountCap.rows[0].count}`);

        const orphanCheck = await pool.query(`
            SELECT COUNT(*) 
            FROM exam_violations v 
            LEFT JOIN users u ON v.student_id = u.user_id 
            WHERE u.user_id IS NULL
        `);
        console.log(`\nViolations with NO matching user: ${orphanCheck.rows[0].count}`);

    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

auditViolations();
