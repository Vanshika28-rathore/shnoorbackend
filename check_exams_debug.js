import pool from "./db/postgres.js";

async function checkExams() {
    try {
        const result = await pool.query("SELECT * FROM exams LIMIT 1");
        console.log("Exams table columns:", Object.keys(result.rows[0] || {}));

        // Check if courses exists in any other way
        const countResult = await pool.query("SELECT COUNT(*) FROM exams");
        console.log("Total exams:", countResult.rows[0].count);

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkExams();
