import express from "express";

const router = express.Router();

console.log("authFallback.js loaded");

// Lightweight fallback for frontend integration tests
// Accepts POST /login and returns a simple success payload
router.post("/login", (req, res) => {
  const { idToken, email, password } = req.body || {};

  // Basic validation
  if (!idToken && !email && !password) {
    return res.status(400).json({ message: "Missing credentials" });
  }

  // Return a minimal success response so frontend can continue
  return res.json({
    ok: true,
    user: {
      id: 1,
      email: email || "test@example.com",
      name: "Fallback User",
    },
    token: "fallback-token",
  });
});

router.post("/register", (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ message: "Email required" });
  return res.status(201).json({ ok: true, message: "Registered (fallback)" });
});

router.post("/logout", (req, res) => {
  return res.json({ ok: true, message: "Logged out (fallback)" });
});

router.get("/me", (req, res) => {
  return res.json({ ok: true, user: { id: 1, email: "test@example.com" } });
});

export default router;
