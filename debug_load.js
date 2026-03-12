import pool from "./db/postgres.js";
console.log("✅ pool loaded");

import usersRoutes from "./routes/users.routes.js";
console.log("✅ usersRoutes loaded");

import coursesRoutes from "./routes/courses.routes.js";
console.log("✅ coursesRoutes loaded");

import adminRoutes from "./routes/admin.routes.js";
console.log("✅ adminRoutes loaded");

import studentExamRoutes from "./routes/studentExam.routes.js";
console.log("✅ studentExamRoutes loaded");

console.log("--- ALL MODULES LOADED SUCCESSFULY ---");
process.exit(0);
