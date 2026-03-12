import pool from "./db/postgres.js";

async function testQuery() {
    try {
        console.log("--- [DEBUG] Testing Optimized getAllViolations Query ---");
        const result = await pool.query(
            `SELECT 
        v.violation_id,
        v.violation_type,
        v.details,
        v.created_at,
        v.student_id,
        v.exam_id,
        u.full_name AS student_name,
        u.email AS student_email,
        COALESCE(e.title, v.exam_id) AS exam_title,
        er.obtained_marks,
        er.total_marks,
        er.percentage AS exam_score,
        er.passed AS exam_status
      FROM exam_violations v
      LEFT JOIN users u ON v.student_id = u.user_id
      LEFT JOIN exams e ON v.exam_id::text = e.exam_id::text
      LEFT JOIN exam_results er ON v.student_id = er.student_id AND v.exam_id::text = er.exam_id::text
      ORDER BY v.created_at DESC`
        );
        console.log(`✅ Query successful! Found ${result.rows.length} rows.`);
        if (result.rows.length > 0) {
            console.log("Sample row:", result.rows[0]);
        }
    } catch (err) {
        console.error("❌ Query failed:", err.message);
    } finally {
        process.exit();
    }
}

testQuery();
