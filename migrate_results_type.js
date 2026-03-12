import pool from "./db/postgres.js";

async function migrate() {
    try {
        console.log("--- [MIGRATION] Changing exam_results.exam_id to VARCHAR ---");

        // First, check if there are any constraints we need to drop
        // Usually, exam_id might be a foreign key or part of a unique constraint.

        await pool.query(`
        ALTER TABLE exam_results 
        ALTER COLUMN exam_id TYPE CHARACTER VARYING
    `);

        console.log("✅ Mutation successful: exam_id is now VARCHAR.");

        // Also check if we should add indices for performance
        await pool.query("CREATE INDEX IF NOT EXISTS idx_exam_results_exam_student ON exam_results (exam_id, student_id)");

    } catch (err) {
        console.error("❌ Migration failed:", err.message);
    } finally {
        process.exit();
    }
}

migrate();
