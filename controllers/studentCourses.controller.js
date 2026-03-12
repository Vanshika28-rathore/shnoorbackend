import pool from "../db/postgres.js";

// Stubs for course-related features since the 'courses' table is missing
export const getStudentCourseById = async (req, res) => {
  res.status(404).json({ message: "Courses system is currently unavailable" });
};

export const getInstructorStudentCount = async (req, res) => {
  res.json({ total_students: 0 });
};

export const enrollStudent = async (req, res) => {
  res.status(404).json({ message: "Enrollment is currently unavailable" });
};

export const checkEnrollmentStatus = async (req, res) => {
  res.json({ enrolled: false });
};

export const getMyCourses = async (req, res) => {
  res.json([]);
};

export const getRecommendedCourses = async (req, res) => {
  res.json([]);
};
