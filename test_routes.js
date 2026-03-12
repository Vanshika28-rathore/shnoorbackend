import "./loadEnv.js";

const routes = [
    "./routes/authWrapper.js",
    "./routes/users.routes.js",
    "./routes/exam.routes.js",
    "./routes/studentCourses.routes.js",
    "./routes/studentExam.routes.js",
    "./routes/admin.routes.js",
    "./routes/assignments.routes.js",
    "./routes/module.routes.js",
    "./routes/courses.routes.js",
];

for (const r of routes) {
    try {
        await import(r);
        console.log("✅", r);
    } catch (e) {
        console.error("❌ FAILED:", r, "-", e.message);
    }
}

console.log("--- DONE ---");
process.exit(0);
