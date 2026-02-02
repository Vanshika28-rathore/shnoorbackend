
const pool = require("../db/postgres.js");
const generatePDF = require("../utils/generateCertificate");

console.log("CONTROLLER LOADED"); // confirm controller load

const generateCertificate = async (user_id) => {
  try {
    console.log("Generate Certificate API Hit:", user_id);

   
    // Fetch certificate data from DB
    
    const result = await pool.query(
      "SELECT exam_name, score FROM certificates WHERE user_id = $1",
      [user_id]
    );

    if (result.rows.length === 0) {
      console.log("No certificate record found for user_id:", user_id);
      return;
    }

    const student = result.rows[0];

    
    //  Score validation
    
    if (Number(student.score) <= 50) {
      console.log(`Score ${student.score} <= 50 → Student not eligible`);
      return;
    }

    
    //  Generate PDF
    
    console.log("Calling generatePDF function...");
    const pdfResult = await generatePDF(student.exam_name, student.score, user_id);

    if (pdfResult.generated) {
      console.log("Certificate PDF Generated Successfully →", pdfResult.filePath);
    } else {
      console.log("PDF was not generated due to low score");
    }

  } catch (err) {
    console.error("Certificate Controller Error:", err.message);
  }
};

// Export so routes can use it
module.exports = { generateCertificate };
