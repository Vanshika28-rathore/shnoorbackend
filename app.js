import "./loadEnv.js";

import express from "express";
import cors from "cors";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://localhost:5177",
  "http://localhost:5178",
  "http://localhost:5179"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));

app.use(express.json());

// Handle invalid JSON bodies gracefully
app.use((err, req, res, next) => {
  if (err && err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('Invalid JSON received:', err.message);
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  next();
});

// test route
app.get("/test", (req, res) => {
  res.json({ ok: true });
});

// Added dummy chat route to stop frontend 404s
app.get("/api/chats", (req, res) => {
  res.json([]);
});

// mount auth wrapper FIRST
import authWrapper from "./routes/authWrapper.js";
app.use("/api/auth", authWrapper);

// Mount core ESM routes
import usersRoutes from "./routes/users.routes.js";
import coursesRoutes from "./routes/courses.routes.js";
import assignmentsRoutes from "./routes/assignments.routes.js";
import examRoutes from "./routes/exam.routes.js";
import moduleRoutes from "./routes/module.routes.js";
import studentCoursesRoutes from "./routes/studentCourses.routes.js";
import studentExamRoutes from "./routes/studentExam.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import settingsRoutes from "./routes/settings.routes.js";

app.use("/api/users", usersRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/student", studentCoursesRoutes);
app.use("/api/studentExam", studentExamRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);

// Global error handlers to prevent crashes
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

const PORT = 5000;

const server = httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`✓ Server running stably on port ${PORT}`);
  console.log(`✓ Ready to accept requests without native crash variants`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
