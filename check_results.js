import pool from "./db/postgres.js";

async function checkResults() {
    try {
        console.log("--- [DEBUG] Checking exam_results Table ---");
        const result = await pool.query(
            `SELECT * FROM exam_results WHERE exam_id::text = 'practice-quiz' LIMIT 5`
        );

        console.log(`✅ Found ${result.rows.length} results for 'practice-quiz'.`);
        if (result.rows.length > 0) {
            console.log("Sample Result:", result.rows[0]);
        }

        const allExams = await pool.query("SELECT DISTINCT exam_id FROM exam_results");
        console.log("All unique exam IDs in results:", allExams.rows.map(r => r.exam_id));

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkResults();
