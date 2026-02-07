console.log("PDF FUNCTION CALLED");
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * generatePDF(exam_name, score, user_id, percentage, student_name)
 * - Creates PDF only if score > 50 or percentage >= 70
 * - Saves in project-root/certificates/certificate_<user_id>_<timestamp>.pdf
 */
const generatePDF = (exam_name, score, user_id, percentage = null, student_name = null) => { //n
  return new Promise((resolve, reject) => {
    try {
      const numericScore = Number(score);
      const numericPercentage = percentage ? Number(percentage) : null;

      // Check if score or percentage qualifies for certificate
      // Certificate is generated when either the raw score or the percentage is >= 50
      const qualifiesByScore = !isNaN(numericScore) && numericScore >= 50;
      const qualifiesByPercentage = numericPercentage !== null && !isNaN(numericPercentage) && numericPercentage >= 50;

      if (!(qualifiesByScore || qualifiesByPercentage)) {
        console.log(`Score ${numericScore} < 50 and Percentage ${numericPercentage} < 50 → PDF not generated`);
        return resolve({ generated: false });
      }

      // Ensure certificates folder exists
      const dir = path.join(process.cwd(), "certificates");
      console.log("SAVING PDF TO:",dir);  //now
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      const timestamp = Date.now();
      const fileName = `certificate_${user_id}_${timestamp}.pdf`;
      const filePath = path.join(dir, fileName);

      const doc = new PDFDocument({ size: "A4", margins: { top: 72, bottom: 72, left: 72, right: 72 } });

      //const stream = fs.createWriteStream(filePath);  nnnnn 
      //doc.pipe(stream);

      // PDF content
      /*doc.fontSize(28).text("Certificate of Completion", { align: "center" });
      doc.moveDown(2);
      doc.fontSize(16).text("This certifies that", { align: "center" });
      doc.moveDown();
      doc.fontSize(22).text(`Student ID: ${user_id}`, { align: "center", underline: true });
      doc.moveDown();
      doc.fontSize(16).text(`has successfully passed the exam: ${exam_name}`, { align: "center" });
      doc.moveDown();
      doc.fontSize(18).text(`Marks Obtained: ${numericScore}`, { align: "center" });
      doc.moveDown(3);
      doc.fontSize(12).text(`Date: ${new Date().toLocaleDateString()}`, { align: "center" });*/
      

  







      

      
      
    // BORDER  main
      
      doc
        .lineWidth(3)
        .strokeColor("#b28a2e")
        .rect(30, 30, doc.page.width - 60, doc.page.height - 60)
        .stroke();
        // TITLE
    
      doc.moveDown(3);
      doc.font("Times-Bold");
      doc.fontSize(34);
      doc.text("CERTIFICATE OF COMPLETION", {
        align: "center",
      });

      doc.moveDown(2);

      
      // BODY TEXT
      
      doc.font("Times-Roman");
      doc.fontSize(24);  //18
      doc.text("This is proudly presented to", {
        align: "center",
      });
      doc.moveDown(1);

      doc.font("Times-Bold");
      doc.fontSize(26);
      doc.text(`${student_name || `Student ID : ${user_id}`}`, {     
        align: "center",
        underline: true,
      });

      doc.moveDown(1);

      doc.font("Times-Roman");
      doc.fontSize(23);  //18
      doc.text(
        `For successfully completing the exam "${exam_name}"`,
        { align: "center" }
      );
      doc.moveDown(1);

      doc.font("Times-Bold");
      doc.text(`Score Achieved : ${numericScore}`, {
        align: "center",
      });

      if (numericPercentage !== null && !isNaN(numericPercentage)) {
        doc.moveDown(0.5);
        doc.font("Times-Roman");
        doc.fontSize(20);
        doc.text(`Percentage: ${numericPercentage}%`, {
          align: "center",
        });
      }
      // FOOTER
      
      doc.moveDown(4);

      doc.fontSize(12);
      doc.text(`Date : ${new Date().toLocaleDateString()}`, 80, 720);

      doc.text("Authorized Signature", 400, 720);
      // Signature line
      doc.moveTo(380, 710).lineTo(540, 710).stroke();  
      doc.end();
        
     
      stream.on("finish", () => {
        console.log(`PDF successfully created → ${filePath}`);
        resolve({ generated: true, filePath });
      });

      stream.on("error", (err) => reject(err));

    } catch (err) {
      console.error("generatePDF error:", err);
      reject(err);
    }
  });
};

export default generatePDF;