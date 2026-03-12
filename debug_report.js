import pool from "./db/postgres.js";

async function checkAll() {
    try {
        // Check exam_results schema
        const schema = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'exam_results'
    `);
        console.log("exam_results columns:", schema.rows.map(r => `${r.column_name}(${r.data_type})`).join(', '));

        // Check exam_results data
        const data = await pool.query("SELECT * FROM exam_results LIMIT 5");
        console.log("exam_results rows:", data.rows.length, data.rows);

        // Test the full report query
        const report = await pool.query(`
      SELECT 
        u.user_id AS student_id,
        u.full_name AS student_name,
        u.email,
        COALESCE(e.title, v.exam_id) AS exam_name,
        er.evaluated_at AS exam_date,
        COALESCE(er.obtained_marks, 0) AS marks_obtained,
        COALESCE(er.total_marks, 0) AS total_marks,
        COALESCE(er.percentage, 0) AS percentage,
        CASE WHEN er.passed IS TRUE THEN 'Pass' WHEN er.passed IS FALSE THEN 'Fail' ELSE '---' END AS status,
        COALESCE(v.total_count, 0) AS total_violations
      FROM users u
      JOIN (
          SELECT student_id, exam_id, COUNT(*) AS total_count
          FROM exam_violations
          GROUP BY student_id, exam_id
      ) v ON u.user_id = v.student_id
      LEFT JOIN exams e ON v.exam_id::text = e.exam_id::text
      LEFT JOIN exam_results er ON u.user_id::text = er.student_id::text AND v.exam_id::text = er.exam_id::text
      WHERE u.role = 'student'
    `);
        console.log("Report rows:", report.rows.length);
        console.log("Sample:", JSON.stringify(report.rows[0], null, 2));
    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        process.exit();
    }
}

checkAll();
