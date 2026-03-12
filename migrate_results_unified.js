import pool from "./db/postgres.js";

async function migrate() {
    try {
        console.log("--- [MIGRATION] Standardizing exam_results Schema ---");

        // 1. Drop constraints
        console.log("Dropping constraints...");
        await pool.query("ALTER TABLE exam_results DROP CONSTRAINT IF EXISTS exam_results_exam_id_fkey");
        await pool.query("ALTER TABLE exam_results DROP CONSTRAINT IF EXISTS exam_results_exam_id_student_id_key");

        // 2. Change type
        console.log("Changing exam_id type to CHARACTER VARYING...");
        await pool.query("ALTER TABLE exam_results ALTER COLUMN exam_id TYPE CHARACTER VARYING");

        // 3. Recreate unique constraint
        console.log("Recreating unique constraint...");
        await pool.query("ALTER TABLE exam_results ADD CONSTRAINT exam_results_exam_id_student_id_key UNIQUE (exam_id, student_id)");

        console.log("✅ Migration successful: exam_results is now standardized.");

    } catch (err) {
        console.error("❌ Migration failed:", err.message);
    } finally {
        process.exit();
    }
}

migrate();
