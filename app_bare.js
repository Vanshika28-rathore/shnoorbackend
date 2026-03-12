import "./loadEnv.js";
import express from "express";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

app.use(express.json());
app.get("/test", (req, res) => res.json({ ok: true }));
app.get("/api/admin/violations", (_, res) => res.json([]));
app.get("/api/admin/violations/summary", (_, res) => res.json([]));

// Global error handlers
process.on("unhandledRejection", (r) => console.error("unhandledRejection:", r));
process.on("uncaughtException", (e) => console.error("uncaughtException:", e.message));

httpServer.listen(5000, "0.0.0.0", () => {
    console.log("✓ bare server on port 5000");
});
