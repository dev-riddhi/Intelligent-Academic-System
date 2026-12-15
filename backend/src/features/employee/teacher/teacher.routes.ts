import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireTeacher } from "./teacher.middleware";
import { recordAttendanceSchema } from "./attendance.validator";
import { gradeSubmissionSchema, queryTeacherAttendanceSchema } from "./teacher.validator";
import { TeacherController } from "./teacher.controller";

export const teacherRoutes = new Hono<AppEnv>();

// Enforce teacher specialization (admins permitted)
teacherRoutes.use("*", requireTeacher);

// GET /employee/teacher/sections
teacherRoutes.get("/sections", TeacherController.getSections);
teacherRoutes.get("/timetable", TeacherController.getTimetable);

// GET /employee/teacher/attendance
teacherRoutes.get(
  "/attendance",
  zValidator("query", queryTeacherAttendanceSchema),
  TeacherController.getAttendance
);

// POST /employee/teacher/attendance
teacherRoutes.post(
  "/attendance",
  zValidator("json", recordAttendanceSchema),
  TeacherController.recordAttendance
);

// GET /employee/teacher/gradebook
teacherRoutes.get("/gradebook", TeacherController.getGradebook);

// POST /employee/teacher/gradebook
teacherRoutes.post(
  "/gradebook",
  zValidator("json", gradeSubmissionSchema),
  TeacherController.submitGrade
);
