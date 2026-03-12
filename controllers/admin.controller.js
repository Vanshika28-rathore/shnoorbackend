import pool from "../db/postgres.js";

// Stub: socket notifications are disabled for stability
const emitNotificationToUser = () => { };


export const getDashboardStats = async (req, res) => {
  try {
    const studentsResult = await pool.query(
      "SELECT COUNT(*) FROM users WHERE role = 'student'",
    );
    const instructorsResult = await pool.query(
      "SELECT COUNT(*) FROM users WHERE role = 'instructor'",
    );
    const pendingExamsResult = await pool.query(
      "SELECT COUNT(*) FROM exams WHERE status = 'pending'",
    );
    res.status(200).json({
      totalStudents: Number(studentsResult.rows[0].count),
      totalInstructors: Number(instructorsResult.rows[0].count),
      pendingCourses: Number(pendingExamsResult.rows[0].count),
    });
  } catch (error) {
    console.error("Admin dashboard stats error:", error);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name AS name, email
FROM users
WHERE role IN ('student') AND status = 'active'
ORDER BY created_at DESC;
`,
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ message: "Failed to fetch students" });
  }
};

{
  /*export const assignCourses = async (req, res) => {
  const { studentIds, courseIds } = req.body;

  if (!studentIds?.length || !courseIds?.length) {
    return res.status(400).json({
      message: "studentIds and courseIds are required",
    });
  }

  try {
    const values = [];
    const placeholders = [];
    let index = 1;

    for (const studentId of studentIds) {
      for (const courseId of courseIds) {
        values.push(studentId, courseId);
        placeholders.push(`($${index}, $${index + 1})`);
        index += 2;
      }
    }

    const query = `
      INSERT INTO course_assignments (student_id, course_id)
      VALUES ${placeholders.join(",")}
      ON CONFLICT DO NOTHING
    `;

    await pool.query(query, values);

    res.status(200).json({
      message: "Courses assigned successfully",
    });
  } catch (error) {
    console.error("Assign courses error:", error);
    res.status(500).json({ message: "Failed to assign courses" });
  }
};*/
}

export const assignCourses = async (req, res) => {
  res.json({ message: "Course assignment system is currently unavailable", assignedCount: 0 });
};

export const updateCourseStatus = async (req, res) => {
  res.status(404).json({ message: "Course status update system is currently unavailable" });
};

export const getNotificationsForUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
      [userId],
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("getNotificationsForUser error:", error);
    res.status(500).json({ message: "Failed to fetch notifications for user" });
  }
};

export const getCoursesByStatus = async (req, res) => {
  res.json({ courses: [] });
};

export const getPendingCourses = async (req, res) => {
  res.json({ courses: [] });
};

export const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT user_id, full_name, role, status, created_at, headline FROM users WHERE user_id = $1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = result.rows[0];

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be approved here",
      });
    }

    if (user.status === "active") {
      return res.status(400).json({
        message: "User is already approved",
      });
    }

    if (user.status === "blocked" || user.status === "rejected") {
      return res.status(400).json({
        message: "User cannot be approved",
      });
    }

    const updatedUser = await pool.query(
      `UPDATE users
       SET status = 'active'
       WHERE user_id = $1
       RETURNING user_id, role, status`,
      [userId],
    );

    // 🚀 AUTO-ASSIGN USER TO APPROPRIATE GROUPS (SKIPPED - GROUPS MISSING)

    res.json({
      message: "User approved successfully",
      user: updatedUser.rows[0],
    });
  } catch (error) {
    console.error("approveUser error:", error);
    res.status(500).json({
      message: "Failed to approve user",
    });
  }
};

export const getPendingUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         user_id,
         full_name,
         email,
         role,
         status,
         created_at
       FROM users
       WHERE status = 'pending'
       ORDER BY created_at DESC`,
    );

    res.json({
      users: result.rows,
    });
  } catch (error) {
    console.error("getPendingUsers error:", error);
    res.status(500).json({
      message: "Failed to fetch pending users",
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body; // 'active' | 'blocked'

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await pool.query(
      `
      UPDATE users
      SET status = $1
      WHERE user_id = $2
      `,
      [status, userId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({ message: `User ${status} successfully` });
  } catch (err) {
    console.error("updateUserStatus error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// 🔍 DEBUG ENDPOINT: Check what groups a user should be assigned to
export const debugUserGroups = async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user info
    const userResult = await pool.query(
      `SELECT user_id, full_name, created_at, headline FROM users WHERE user_id = $1`,
      [userId],
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = userResult.rows[0];

    // Get all groups
    const allGroups = await pool.query(
      `SELECT group_id, group_name, start_date, end_date, created_by FROM groups`,
    );

    // Check timestamp groups
    const timestampMatches = [];
    for (const group of allGroups.rows) {
      if (group.created_by === null && group.start_date && group.end_date) {
        const isMatch =
          user.created_at >= group.start_date &&
          user.created_at <= group.end_date;
        timestampMatches.push({
          group_id: group.group_id,
          group_name: group.group_name,
          user_created_at: user.created_at,
          group_start_date: group.start_date,
          group_end_date: group.end_date,
          isMatch: isMatch,
        });
      }
    }

    // College/headline matching disabled — handled by fallback only
    let collegeMatch = null;

    // Get current group assignments
    const currentGroups = await pool.query(
      `SELECT gu.group_id, g.group_name FROM group_users gu 
       JOIN groups g ON gu.group_id = g.group_id 
       WHERE gu.user_id = $1`,
      [userId],
    );

    res.json({
      user: user,
      timestampGroupMatches: timestampMatches,
      collegeMatch: collegeMatch,
      currentAssignments: currentGroups.rows,
      allGroups: allGroups.rows,
    });
  } catch (error) {
    console.error("debugUserGroups error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 🔍 DATABASE SCHEMA DIAGNOSTIC: Check all tables and their structure
export const diagnosticDatabaseSchema = async (req, res) => {
  try {
    const diagnostics = {};

    // 1. Check if tables exist and their structure
    const tables = [
      "users",
      "groups",
      "group_users",
      "courses",
      "course_assignments",
    ];

    for (const tableName of tables) {
      try {
        const tableInfo = await pool.query(
          `SELECT column_name, data_type, is_nullable, column_default
           FROM information_schema.columns
           WHERE table_name = $1
           ORDER BY ordinal_position`,
          [tableName],
        );

        if (tableInfo.rows.length > 0) {
          diagnostics[tableName] = {
            exists: true,
            columns: tableInfo.rows,
            columnNames: tableInfo.rows.map((c) => c.column_name),
          };
        } else {
          diagnostics[tableName] = { exists: false };
        }
      } catch (err) {
        diagnostics[tableName] = { exists: false, error: err.message };
      }
    }

    // 2. Count records in each table
    try {
      const userCount = await pool.query(`SELECT COUNT(*) as count FROM users`);
      diagnostics.userCount = userCount.rows[0].count;
    } catch (e) {
      diagnostics.userCount = "Error";
    }

    try {
      const groupCount = await pool.query(
        `SELECT COUNT(*) as count FROM groups`,
      );
      diagnostics.groupCount = groupCount.rows[0].count;
    } catch (e) {
      diagnostics.groupCount = "Error";
    }

    try {
      const groupUsersCount = await pool.query(
        `SELECT COUNT(*) as count FROM group_users`,
      );
      diagnostics.groupUsersCount = groupUsersCount.rows[0].count;
    } catch (e) {
      diagnostics.groupUsersCount = "Error";
    }

    // 3. Show sample data
    try {
      const sampleGroups = await pool.query(`SELECT * FROM groups LIMIT 5`);
      diagnostics.sampleGroups = sampleGroups.rows;
    } catch (e) {
      diagnostics.sampleGroups = [];
    }

    try {
      const sampleGroupUsers = await pool.query(
        `SELECT * FROM group_users LIMIT 5`,
      );
      diagnostics.sampleGroupUsers = sampleGroupUsers.rows;
    } catch (e) {
      diagnostics.sampleGroupUsers = [];
    }

    try {
      const pendingStudents = await pool.query(
        `SELECT user_id, full_name, email, created_at FROM users WHERE role = 'student' AND status = 'pending' LIMIT 5`,
      );
      diagnostics.pendingStudents = pendingStudents.rows;
    } catch (e) {
      diagnostics.pendingStudents = [];
    }

    // 4. Check constraints and indexes
    try {
      const constraints = await pool.query(
        `SELECT constraint_name, constraint_type
         FROM information_schema.table_constraints
         WHERE table_name IN ('group_users', 'groups', 'users')`,
      );
      diagnostics.constraints = constraints.rows;
    } catch (e) {
      diagnostics.constraints = [];
    }

    res.json({
      timestamp: new Date().toISOString(),
      diagnostics: diagnostics,
      recommendations: generateRecommendations(diagnostics),
    });
  } catch (error) {
    console.error("diagnosticDatabaseSchema error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ HELPER: Bulk assign all active students to a group
export const bulkAssignStudentsToGroup = async (req, res) => {
  res.json({ message: "Group assignment system is currently unavailable", studentsAssigned: 0 });
};

export const getAllViolations = async (req, res) => {
  try {
    console.log("\n--- [ADMIN] Fetching All Violations ---");
    const result = await pool.query(
      `SELECT 
        v.violation_id,
        v.violation_type,
        v.details,
        v.created_at,
        v.student_id,
        v.exam_id,
        u.full_name AS student_name,
        u.email AS student_email,
        COALESCE(e.title, v.exam_id) AS exam_title,
        er.obtained_marks,
        er.total_marks,
        er.percentage AS exam_score,
        er.passed AS exam_status
      FROM exam_violations v
      LEFT JOIN users u ON v.student_id = u.user_id
      LEFT JOIN exams e ON v.exam_id::text = e.exam_id::text
      LEFT JOIN exam_results er ON v.student_id = er.student_id AND v.exam_id::text = er.exam_id::text
      ORDER BY v.created_at DESC`
    );

    console.log(`✅ Found ${result.rows.length} violations in database.`);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("❌ getAllViolations error:", error.message);
    res.status(500).json({ message: "Failed to fetch violations" });
  }
};

export const getViolationsSummary = async (req, res) => {
  try {
    console.log("\n--- [ADMIN] Fetching Violations Summary ---");
    const result = await pool.query(
      `SELECT 
        u.user_id,
        u.full_name AS student_name,
        u.email AS student_email,
        COUNT(CASE WHEN v.violation_type IN ('NO_FACE', 'no_face') THEN 1 END) AS no_face_count,
        COUNT(CASE WHEN v.violation_type IN ('MULTIPLE_FACES', 'multiple_faces') THEN 1 END) AS multiple_faces_count,
        COUNT(CASE WHEN v.violation_type IN ('PHONE_DETECTED', 'OBJECT_DETECTION', 'phone_detected', 'object_detection') THEN 1 END) AS phone_detected_count,
        COUNT(CASE WHEN v.violation_type IN ('LOUD_NOISE', 'loud_noise') THEN 1 END) AS loud_noise_count,
        COUNT(CASE WHEN v.violation_type IN ('VOICE_DETECTION', 'voice_detection') THEN 1 END) AS voice_detected_count,
        COUNT(CASE WHEN v.violation_type NOT IN ('NO_FACE', 'no_face', 'MULTIPLE_FACES', 'multiple_faces', 'PHONE_DETECTED', 'phone_detected', 'OBJECT_DETECTION', 'object_detection', 'LOUD_NOISE', 'loud_noise', 'VOICE_DETECTION', 'voice_detection') THEN 1 END) AS others_count,
        COUNT(v.violation_id) AS total_count
      FROM users u
      JOIN exam_violations v ON u.user_id = v.student_id
      WHERE u.role = 'student'
      GROUP BY u.user_id, u.full_name, u.email
      ORDER BY total_count DESC`
    );

    console.log(`✅ Found ${result.rows.length} students with violations.`);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("❌ getViolationsSummary error:", error.message);
    res.status(500).json({ message: "Failed to fetch violations summary" });
  }
};

export const getDetailedViolationsReport = async (req, res) => {
  try {
    console.log("\n--- [ADMIN] Fetching Detailed Violations Report ---");
    const result = await pool.query(
      `SELECT 
          u.user_id AS student_id,
          u.full_name AS student_name,
          u.email,
          COALESCE(e.title, v.exam_id) AS exam_name,
          er.evaluated_at AS exam_date,
          COALESCE(er.obtained_marks, 0) AS marks_obtained,
          COALESCE(er.total_marks, 0) AS total_marks,
          COALESCE(er.percentage, 0) AS percentage,
          CASE WHEN er.passed IS TRUE THEN 'Pass' WHEN er.passed IS FALSE THEN 'Fail' ELSE '---' END AS status,
          COALESCE(v.no_face_count, 0) AS no_face,
          COALESCE(v.multiple_faces_count, 0) AS multiple_faces,
          COALESCE(v.phone_detected_count, 0) AS phone_detected,
          COALESCE(v.loud_noise_count, 0) AS loud_noise,
          COALESCE(v.voice_detected_count, 0) AS voice_detected,
          COALESCE(v.total_count, 0) AS total_violations,
          CASE WHEN v.total_count > 0 THEN 'Yes' ELSE 'No' END AS flagged
      FROM users u
      JOIN (
          SELECT 
              student_id, 
              exam_id,
              COUNT(CASE WHEN violation_type IN ('NO_FACE', 'no_face') THEN 1 END) AS no_face_count,
              COUNT(CASE WHEN violation_type IN ('MULTIPLE_FACES', 'multiple_faces') THEN 1 END) AS multiple_faces_count,
              COUNT(CASE WHEN violation_type IN ('PHONE_DETECTED', 'OBJECT_DETECTION', 'phone_detected', 'object_detection') THEN 1 END) AS phone_detected_count,
              COUNT(CASE WHEN violation_type IN ('LOUD_NOISE', 'loud_noise') THEN 1 END) AS loud_noise_count,
              COUNT(CASE WHEN violation_type IN ('VOICE_DETECTION', 'voice_detection') THEN 1 END) AS voice_detected_count,
              COUNT(*) AS total_count
          FROM exam_violations
          GROUP BY student_id, exam_id
      ) v ON u.user_id = v.student_id
      LEFT JOIN exams e ON v.exam_id::text = e.exam_id::text
      LEFT JOIN exam_results er ON u.user_id = er.student_id AND v.exam_id::text = er.exam_id::text
      WHERE u.role = 'student'
      ORDER BY u.full_name, exam_name`
    );

    console.log(`✅ Generated report with ${result.rows.length} records.`);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("❌ getDetailedViolationsReport error:", error.message);
    res.status(500).json({ message: "Failed to fetch detailed report" });
  }
};

// Helper function to generate recommendations
function generateRecommendations(diagnostics) {
  const recommendations = [];

  if (!diagnostics.group_users?.exists) {
    recommendations.push({
      severity: "CRITICAL",
      message: "group_users table does not exist!",
      action:
        "You need to create the group_users table with columns: group_id, user_id, assigned_at",
    });
  }

  if (diagnostics.groupCount === 0 || diagnostics.groupCount === "0") {
    recommendations.push({
      severity: "WARNING",
      message: "No groups exist in the database",
      action: "Create at least one group before assigning users",
    });
  }

  if (
    diagnostics.groupUsersCount === 0 ||
    diagnostics.groupUsersCount === "0"
  ) {
    recommendations.push({
      severity: "INFO",
      message: "No users have been assigned to groups yet",
      action:
        "This is normal - assignments should happen when admin approves users",
    });
  }

  const requiredColumns = {
    users: [
      "user_id",
      "full_name",
      "email",
      "role",
      "status",
      "created_at",
      "headline",
    ],
    groups: ["group_id", "group_name", "start_date", "end_date", "created_by"],
    group_users: ["group_id", "user_id", "assigned_at"],
  };

  for (const [table, columns] of Object.entries(requiredColumns)) {
    if (diagnostics[table]?.exists) {
      const tableColumns = diagnostics[table].columnNames;
      const missing = columns.filter((col) => !tableColumns.includes(col));
      if (missing.length > 0) {
        recommendations.push({
          severity: "ERROR",
          message: `Table '${table}' is missing columns: ${missing.join(", ")}`,
          action: `Add these columns to the ${table} table`,
        });
      }
    }
  }

  return recommendations;
}
