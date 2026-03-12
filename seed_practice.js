import pool from "./db/postgres.js";

async function seedResult() {
    try {
        const student_id = "ba781a7a-e5fb-4ca1-b1c0-00e8b5aa4700"; // Based on earlier debug output
        const exam_id = "practice-quiz";

        console.log(`Inserting practice result for student ${student_id}...`);

        await pool.query(
            `INSERT INTO exam_results (student_id, exam_id, obtained_marks, total_marks, percentage, passed, evaluated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (student_id, exam_id) DO UPDATE SET
       obtained_marks = $3, total_marks = $4, percentage = $5, passed = $6`,
            [student_id, exam_id, 8, 10, 80, true]
        );

        console.log("✅ Result seeded significantly!");
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

seedResult();
