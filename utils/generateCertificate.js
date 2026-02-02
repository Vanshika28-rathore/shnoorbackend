console.log("PDF FUNCTION CALLED");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

/**
 * generatePDF(exam_name, score, user_id)
 * - Creates PDF only if score > 50
 * - Saves in project-root/certificates/certificate_<user_id>_<timestamp>.pdf
 */
const generatePDF = (exam_name, score, user_id) => { //n
  return new Promise((resolve, reject) => {
    try {
      const numericScore = Number(score);

      if (!(numericScore > 50)) {
        console.log(`Score ${numericScore} <= 50 → PDF not generated`);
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

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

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
      

  






//third design of certifcate
// ================= BORDER =================
      /*doc
        .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
        .lineWidth(3)
        .stroke("#8B6B3E"); // golden border

      // ================= TITLE =================
      doc
        .fontSize(40)
        .fillColor("#3B2F2F")
        .text("CERTIFICATE OF COMPLETION", {
          align: "center",
          underline: true,
        });

      doc.moveDown(1.5);
     
       // ================= SUB TITLE =================
      doc
        .fontSize(18)
        .fillColor("#000")
        .text("This is proudly presented to", { align: "center" });

      doc.moveDown();

      // ================= NAME =================
      doc
        .fontSize(30)
        .fillColor("#1C3D5A")
        .text(`Student ID: ${user_id}`, {
          align: "center",
        });

      doc.moveDown();
      // ================= COURSE =================
      doc
        .fontSize(22)
        .fillColor("#000")
        .text(
          `For successfully completing the examination`,
          { align: "center" }
        );

      doc.moveDown(0.5);

      doc
        .fontSize(18)
        .fillColor("#3B2F2F")
        .text(`${exam_name}`, { align: "center" });

      doc.moveDown(1);
      // ================= MARKS =================
      doc
        .fontSize(18)
        .fillColor("#000")
        .text(`Marks Obtained: ${numericScore}`, {
          align: "center",
        });

      doc.moveDown(3);

      // ================= FOOTER =================
      const date = new Date().toLocaleDateString();

      doc.fontSize(14).text(`Date: ${date}`, 80, 650);

      doc
        .fontSize(12)
        .text("Authorized Signature", 400, 650);
        // ================= SEAL CIRCLE =================
      doc
        .circle(100, 600, 35)
        .lineWidth(2)
        .stroke("#C9A227");

      doc
        .fontSize(10)
        .fillColor("#C9A227")
        .text("OFFICIAL", 75, 595);*/
      // BACKGROUND
      // ======================
      doc.rect(0, 0, doc.page.width, doc.page.height).fill("#f7f2e8");
      doc.fillColor("#000");

      
      // BORDER
      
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
      doc.text(`Student ID : ${user_id}`, {     //abhi change kiya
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

module.exports = generatePDF;