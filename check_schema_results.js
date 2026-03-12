import pool from "./db/postgres.js";

async function checkSchema() {
    try {
        console.log("--- [DEBUG] Checking exam_results Schema ---");
        const result = await pool.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'exam_results'
    `);
        console.log("Columns in exam_results:");
        result.rows.forEach(r => console.log(`${r.column_name}: ${r.data_type}`));
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkSchema();
