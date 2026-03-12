import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";
dotenv.config();

async function testQuery() {
    const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'shnoor_db',
        user: process.env.DB_USER || 'postgres',
        password: String(process.env.DB_PASSWORD || ""),
    });

    try {
        console.log("--- TESTING DASHBOARD SUMMARY QUERY ---");
        const query = `
            SELECT 
                u.user_id,
                u.full_name AS student_name,
                u.email AS student_email,
                COUNT(v.violation_id) AS total_count
            FROM users u
            JOIN exam_violations v ON u.user_id = v.student_id
            WHERE u.role = 'student'
            GROUP BY u.user_id, u.full_name, u.email
            ORDER BY total_count DESC
        `;

        const res = await pool.query(query);
        console.log(`Query returned ${res.rows.length} rows.`);
        console.table(res.rows);

        if (res.rows.length === 0) {
            console.log("\nDebug Info:");
            const vStudents = await pool.query("SELECT DISTINCT student_id FROM exam_violations");
            console.log("Unique student_ids in exam_violations:");
            console.table(vStudents.rows);

            const firstId = vStudents.rows[0]?.student_id;
            if (firstId) {
                const userRes = await pool.query("SELECT user_id, full_name, role FROM users WHERE user_id = $1", [firstId]);
                console.log(`\nUser check for ID ${firstId}:`);
                console.table(userRes.rows);
            }
        }

    } catch (err) {
        console.error("❌ QUERY FAILED:", err.message);
    } finally {
        await pool.end();
    }
}

testQuery();
