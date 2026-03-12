import pool from "./db/postgres.js";

async function checkData() {
    try {
        const vResult = await pool.query("SELECT DISTINCT exam_id FROM exam_violations");
        console.log("Unique exam_ids in violations:", vResult.rows.map(r => r.exam_id));

        const rResult = await pool.query("SELECT DISTINCT exam_id FROM exam_results");
        console.log("Unique exam_ids in results:", rResult.rows.map(r => r.exam_id));

        const practiceV = await pool.query("SELECT COUNT(*) FROM exam_violations WHERE exam_id = 'practice-quiz'");
        console.log("Practice Quiz violations count:", practiceV.rows[0].count);
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkData();
