import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeePermission } from "../../../middleware/employee.middleware";
import { recordAttendanceSchema } from "./attendance.validator";
import { gradeSubmissionSchema, queryTeacherAttendanceSchema } from "./teacher.validator";
import { TeacherController } from "./teacher.controller";

export const teacherRoutes = new Hono<AppEnv>();

// GET /employee/teacher/sections
teacherRoutes.get(
  "/sections",
  requireEmployeePermission("academics:read"),
  TeacherController.getSections
);
teacherRoutes.get(
  "/timetable",
  requireEmployeePermission("academics:read"),
  TeacherController.getTimetable
);

// GET /employee/teacher/attendance
teacherRoutes.get(
  "/attendance",
  requireEmployeePermission("attendance:read"),
  zValidator("query", queryTeacherAttendanceSchema),
  TeacherController.getAttendance
);

// POST /employee/teacher/attendance
teacherRoutes.post(
  "/attendance",
  requireEmployeePermission("attendance:write"),
  zValidator("json", recordAttendanceSchema),
  TeacherController.recordAttendance
);

// GET /employee/teacher/gradebook
teacherRoutes.get(
  "/gradebook",
  requireEmployeePermission("grades:read"),
  TeacherController.getGradebook
);

// POST /employee/teacher/gradebook
teacherRoutes.post(
  "/gradebook",
  requireEmployeePermission("grades:write"),
  zValidator("json", gradeSubmissionSchema),
  TeacherController.submitGrade
);
