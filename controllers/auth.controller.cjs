const admin = require("../services/firebaseAdmin.js");
const pool = require("../db/postgres.js");

const register = async (req, res) => {
  try {
    const { token, fullName, role } = req.body;

    if (!token || !fullName || !role) {
      return res.status(400).json({
        message: "Firebase token, full name, and role are required",
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);

    const firebaseUid = decodedToken.uid;
    const email = decodedToken.email;

    const existingUser = await pool.query(
      `SELECT user_id FROM users WHERE firebase_uid = $1`,
      [firebaseUid]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ message: "User already registered. Please login." });
    }

    const status = "pending";

    const newUser = await pool.query(
      `INSERT INTO users
       (firebase_uid, full_name, email, role, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id, full_name, email, role, status`,
      [firebaseUid, fullName, email, role, status]
    );

    res.status(201).json({
      message: "Registration successful. Your account is pending admin approval.",
      user: newUser.rows[0],
    });
  } catch (error) {
    console.error("authController register error:", error);
    res.status(401).json({ message: "Invalid or expired Firebase token" });
  }
};

const login = async (req, res) => {
  try {
    const { uid: firebaseUid } = req.firebase || {};

    const result = await pool.query(
      `SELECT user_id, role, status
       FROM users
       WHERE firebase_uid = $1`,
      [firebaseUid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not registered. Please register first." });
    }

    const user = result.rows[0];

    if (user.status === "pending") {
      return res.status(403).json({ message: "Your account is pending admin approval" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ message: "Your account is blocked. Contact admin." });
    }

    return res.status(200).json({ message: "Login successful", user });
  } catch (error) {
    console.error("authController login error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const logout = async (req, res) => {
  res.status(200).json({ message: "Logout successful" });
};

const getMe = async (req, res) => {
  try {
    res.json({
      user_id: req.user.user_id,
      full_name: req.user.full_name,
      email: req.user.email,
      role: req.user.role,
      status: req.user.status,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user" });
  }
};

module.exports = { register, login, logout, getMe };
