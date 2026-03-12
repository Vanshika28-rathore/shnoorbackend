import express from "express";
import firebaseAuth from "../middlewares/firebaseAuth.js";
import attachUser from "../middlewares/attachUser.js";
import * as auth from "../controllers/auth.controller.js";

const router = express.Router();

const safeHandler = (fnName) => async (req, res, next) => {
  try {
    if (!auth || !auth[fnName]) {
      return res.status(500).json({ message: "Auth controllers not loaded" });
    }
    await auth[fnName](req, res, next);
  } catch (err) {
    next(err);
  }
};

router.post("/register", safeHandler("register"));

router.post("/login", firebaseAuth, safeHandler("login"));

router.post("/logout", firebaseAuth, attachUser, safeHandler("logout"));

router.get("/me", firebaseAuth, attachUser, safeHandler("getMe"));

export default router;
