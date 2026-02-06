import express from "express";
import {
  getMyProfile,
  getAllUsers,
  addInstructor,
  updateUserStatus,
  updateMyProfile,
} from "../controllers/user.controller.js";

import firebaseAuth from "../middlewares/firebaseAuth.js";
import attachUser from "../middlewares/attachUser.js";
import roleGuard from "../middlewares/roleGuard.js";
import pool from "../db/postgres.js";

const router = express.Router();
router.get("/me", async (req, res) => {
  try {
    if (!req.headers.authorization) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Token from header (Bearer <token>)
    //const token = req.headers.authorization.split(" ")[1];

    // Yahan Firebase se verify karna optional hai agar tum backend me Firebase use kar rahi ho
    // const decoded = await admin.auth().verifyIdToken(token);
    // const firebase_uid = decoded.uid;

    // TEMP: abhi Firebase UID ke bina fetch kar rahe hain
    // Tum testing ke liye ek student pick kar sakti ho:
    const result = await pool.query(
      "SELECT user_id, full_name, email, xp FROM users WHERE status='active' LIMIT 1"
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Map database fields to expected frontend fields
    const userData = {
      id: result.rows[0].user_id,
      user_id: result.rows[0].user_id,
      name: result.rows[0].full_name,
      displayName: result.rows[0].full_name,
      full_name: result.rows[0].full_name,
      email: result.rows[0].email,
      xp: result.rows[0].xp
    };

    res.json(userData);

  } catch (err) {
    console.error("GET /me error:", err.message);
    res.status(500).json({ error: err.message });
  }
});





/*router.get(
  "/me",
  firebaseAuth,
  attachUser,
  getMyProfile
);*/

router.get(
  "/",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  getAllUsers
);

router.post(
  "/instructors",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  addInstructor
);

router.patch(
  "/:userId/status",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  updateUserStatus
);

router.put(
  "/me",
  firebaseAuth,
  attachUser,
  updateMyProfile
);

export default router;
