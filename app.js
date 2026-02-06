// Load environment variables FIRST - before any other imports
import "./loadEnv.js";

import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import firebaseAuth from "./middlewares/firebaseAuth.js";
import attachUser from "./middlewares/attachUser.js";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Make io available globally for use in controllers
global.io = io;

const allowedOrigins = ["http://localhost:5173"];

app.use(
  cors({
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

// certificate routes
import certificateRoutes from "./routes/certificateRoutes.js";
app.use("/api/certificate", certificateRoutes);

// mount auth wrapper
import authWrapper from "./routes/authWrapper.js";
app.use("/api/auth", authWrapper);

// quick inline test route to verify POST routing
app.post("/api/auth/_test_inline", (req, res) => {
  return res.json({ ok: true, message: "inline test route working" });
});

// Mount ESM routes
import usersRoutes from "./routes/users.routes.js";
import coursesRoutes from "./routes/courses.routes.js";
import assignmentsRoutes from "./routes/assignments.routes.js";
import examRoutes from "./routes/exam.routes.js";
import moduleRoutes from "./routes/module.routes.js";
import studentCoursesRoutes from "./routes/studentCourses.routes.js";
import studentExamRoutes from "./routes/studentExam.routes.js";
import adminRoutes from "./routes/admin.routes.js";

app.use("/api/users", usersRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/student", studentCoursesRoutes);
app.use("/api/studentExam", studentExamRoutes);
app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;
// print mounted routes for debugging
if (app._router && app._router.stack) {
  console.log("Mounted routes:");
  app._router.stack.forEach((middleware) => {
    if (middleware.route) {
      const methods = Object.keys(middleware.route.methods).join(",");
      console.log(methods.toUpperCase(), middleware.route.path);
    } else if (middleware.name === "router" && middleware.handle && middleware.handle.stack) {
      middleware.handle.stack.forEach((handler) => {
        if (handler.route) {
          const methods = Object.keys(handler.route.methods).join(",");
          console.log(methods.toUpperCase(), handler.route.path);
        }
      });
    }
  });
}

// Global error handlers to prevent crashes
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  // Don't exit - keep the server running
});

const server = httpServer.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`✓ Socket.IO available at http://localhost:${PORT}`);
  console.log(`✓ Ready to accept requests`);
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log(`✓ Socket connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`✗ Socket disconnected: ${socket.id}`);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});


