  import pool from "../../db/postgres.js";

/**
 * Instructor creates an exam
 */
export const createExam = async (req, res) => {
  try {
    const {
      title,
      description,
      duration,
      passPercentage,
      courseId,
      validity_value,
      validity_unit
    } = req.body;

    const instructorId = req.user.id;

    if (!title || !duration || !passPercentage) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // RULE ENFORCEMENT
    if (!courseId) {
      if (!validity_value || !validity_unit) {
        return res.status(400).json({
          message: "Standalone exams must have validity"
        });
      }
    } else {
      if (validity_value || validity_unit) {
        return res.status(400).json({
          message: "Course-linked exams must not have validity"
        });
      }
    }

    const { rows } = await pool.query(
      `
      INSERT INTO exams
      (title, description, duration, pass_percentage, instructor_id, course_id, validity_value, validity_unit)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING exam_id,title,duration,pass_percentage
      `,
      [
        title,
        description,
        duration,
        passPercentage,
        instructorId,
        courseId || null,
        validity_value || null,
        validity_unit || null
      ]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Create exam error:", err);
    res.status(500).json({ message: "Failed to create exam" });
  }
};

/**
 * Instructor fetches exams
 */
export const getInstructorExams = async (req, res) => {
  try {
    const instructorId = req.user.id;

    const { rows } = await pool.query(
      `
      SELECT exam_id,title,duration,pass_percentage,created_at
      FROM exams
      WHERE instructor_id=$1
      ORDER BY created_at DESC
      `,
      [instructorId]
    );

    res.json(rows);
  } catch (err) {
    console.error("Fetch instructor exams error:", err);
    res.status(500).json({ message: "Failed to fetch exams" });
  }
};

/**
 * Students fetch exams
 */
export const getAllExamsForStudents = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `
      SELECT exam_id,title,duration,pass_percentage
      FROM exams
      ORDER BY created_at DESC
      `
    );

    res.json(rows);
  } catch (err) {
    console.error("Fetch exams error:", err);
    res.status(500).json({ message: "Failed to fetch exams" });
  }
};

/**
 * FINAL RESULT SUBMIT + CERTIFICATE AUTO GENERATION
 */
export const submitExamResult = async (req, res) => {
  try {
    const { examId } = req.params;
    const studentId = req.user.id;

    // get result
    const result = await pool.query(
      `
      SELECT score, total_marks, passed
      FROM exam_results
      WHERE exam_id=$1 AND student_id=$2
      `,
      [examId, studentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Result not found"
      });
    }

    const examResult = result.rows[0];

    // PASS → CERTIFICATE GENERATE
    if (examResult.passed === true) {
      await pool.query(
        `
        INSERT INTO certificates (student_id, exam_id)
        VALUES ($1,$2)
        ON CONFLICT DO NOTHING
        `,
        [studentId, examId]
      );
    }

    res.json({
      success: true,
      passed: examResult.passed,
      message: "Exam finalized & certificate generated"
    });
  } catch (error) {
    console.error("Submit exam result error:", error);
    res.status(500).json({ message: "Result processing failed" });
  }
};
