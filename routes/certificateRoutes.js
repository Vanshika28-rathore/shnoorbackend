console.log("certificateRoutes.js loaded");
const {generateCertificate } = require("../controllers/certificateController");   //NOW
const express = require("express");
const router = express.Router();
const pool = require("../db/postgres");
//const { generateCertificate } = require("../controllers/certificateController");
//const {generateCertificate } = require("../controllers/certificateController");   //NOW



// POST → Add certificate data


router.post("/add", async (req, res) => {
  try {
    const { user_id, exam_name, score, certificate_id } = req.body;

    // basic validation
    if (!user_id || !exam_name || score === undefined) {
      return res.status(400).json({
        message: "user_id, exam_name and score are required",
      });
    }

    // score condition
    if (Number(score) <= 50) {
      return res.status(400).json({
        message: "Score is less than or equal to 50, certificate not generated",
      });
    }

    const result = await pool.query(
      `INSERT INTO certificates (user_id, exam_name, score, certificate_id)   
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, exam_name, score, certificate_id || null]
    );
    //pdf generate
    console.log(" certificate data inserted");  //NOW
    await generateCertificate(user_id); //pdf

    res.status(201).json({
      message: "Certificate data saved successfully",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("POST /add error:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// GET → Fetch certificate by user_id

router.get("/:user_id", async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      "SELECT * FROM certificates WHERE user_id = $1",
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Certificate not found for this user",
      });
    }
   

    res.json(result.rows[0]);
  } catch (err) {
    console.error("GET /:user_id error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
