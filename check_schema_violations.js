import pool from "./db/postgres.js";

async function checkSchema() {
    try {
        console.log("--- [DEBUG] Checking exam_violations Schema ---");
        const result = await pool.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'exam_violations'
    `);
        console.log("Columns in exam_violations:");
        result.rows.forEach(r => console.log(`${r.column_name}: ${r.data_type}`));
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkSchema();
