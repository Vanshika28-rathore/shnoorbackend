import "./loadEnv.js";
import express from "express";
import cors from "cors";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Only admin routes - no others
import adminRoutes from "./routes/admin.routes.js";
app.use("/api/admin", adminRoutes);

app.get("/test", (req, res) => res.json({ ok: true }));

process.on("unhandledRejection", (r) => console.error("❌ Rejection:", r));
process.on("uncaughtException", (e) => console.error("❌ Exception:", e.message));

httpServer.listen(5000, () => {
    console.log("✓ Minimal admin-only server on port 5000");
});
