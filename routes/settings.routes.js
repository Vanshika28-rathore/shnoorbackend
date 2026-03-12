import express from "express";
import { saveCertificateConfig, getCertificateConfig } from "../controllers/settings.controller.js";
import firebaseAuth from "../middlewares/firebaseAuth.js";
import attachUser from "../middlewares/attachUser.js";
import roleGuard from "../middlewares/roleGuard.js";

const router = express.Router();

// Get config (Public/Student can read too if needed, but we apply admin guard for saving)
router.get("/certificate", getCertificateConfig);

// Save config (Admin ONLY)
router.post(
    "/certificate",
    firebaseAuth,
    attachUser,
    roleGuard("admin"),
    saveCertificateConfig
);

export default router;
