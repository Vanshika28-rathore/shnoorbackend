import pool from "../db/postgres.js";
import generatePDF from "../utils/generateCertificate.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Generate certificate for quiz completion
const generateQuizCertificate = async (req, res) => {
  try {
    // Get database user_id from firebase_uid
    const userResult = await pool.query(
      'SELECT user_id, full_name FROM users WHERE firebase_uid = $1',
      [req.firebase.uid]
    );
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        message: "User not found in database" 
      });
    }
    
    const user_id = userResult.rows[0].user_id;
    const student_name = userResult.rows[0].full_name;
    const { exam_name, percentage } = req.body;

    if (!exam_name || !percentage) {
      return res.status(400).json({ 
        message: "exam_name and percentage are required" 
      });
    }

    const numericPercentage = Number(percentage);

    // Check if percentage qualifies (50% or above)
    if (isNaN(numericPercentage) || numericPercentage < 50) {
      return res.status(400).json({ 
        message: "Score is below 50%. Certificate cannot be generated." 
      });
    }

    console.log(`Generating certificate for user ${user_id}: ${exam_name} - ${numericPercentage}%`);

    // Generate PDF with percentage
    const pdfResult = await generatePDF(exam_name, numericPercentage, user_id, numericPercentage, student_name);

    if (pdfResult.generated) {
      console.log("Quiz Certificate PDF Generated Successfully →", pdfResult.filePath);

      // Insert a record into certificates table so frontend can list it
      try {
        const certificateId = path.basename(pdfResult.filePath);
        const insertRes = await pool.query(
          `INSERT INTO certificates (user_id, exam_name, score, certificate_id, issued_at)
           VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
          [user_id, exam_name, numericPercentage, certificateId]
        );

        return res.status(200).json({ 
          success: true,
          message: "Certificate generated and recorded",
          filePath: pdfResult.filePath,
          certificate: insertRes.rows[0]
        });
      } catch (dbErr) {
        console.error("Failed to insert certificate record:", dbErr);
        return res.status(200).json({ 
          success: true,
          message: "Certificate generated but failed to record in DB",
          filePath: pdfResult.filePath
        });
      }
    } else {
      return res.status(400).json({ 
        success: false,
        message: "Certificate could not be generated" 
      });
    }

  } catch (err) {
    console.error("Quiz Certificate Generation Error:", err.message);
    res.status(500).json({ 
      message: "Failed to generate certificate",
      error: err.message 
    });
  }
};

// Export so routes can use it
export { generateCertificate, generateQuizCertificate };



