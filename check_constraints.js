import pool from "./db/postgres.js";

async function checkConstraints() {
    try {
        console.log("--- [DEBUG] Checking Constraints for exam_results ---");
        const result = await pool.query(`
        SELECT conname 
        FROM pg_constraint 
        WHERE conrelid = 'exam_results'::regclass
    `);
        console.log("Constraints found:");
        result.rows.forEach(r => console.log(r.conname));
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkConstraints();
