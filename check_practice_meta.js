import pool from "./db/postgres.js";

async function checkPracticeMeta() {
    try {
        console.log("--- [DEBUG] Checking metadata for 'practice-quiz' ---");

        const examCheck = await pool.query("SELECT * FROM exams WHERE exam_id::text = 'practice-quiz'");
        console.log("Exam record found:", examCheck.rows.length > 0 ? "Yes" : "No");

        const questionsCheck = await pool.query("SELECT * FROM exam_questions WHERE exam_id::text = 'practice-quiz'");
        console.log(`Questions found for 'practice-quiz': ${questionsCheck.rows.length}`);

        if (questionsCheck.rows.length > 0) {
            console.log("Sample Question ID:", questionsCheck.rows[0].question_id);
        }

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkPracticeMeta();
