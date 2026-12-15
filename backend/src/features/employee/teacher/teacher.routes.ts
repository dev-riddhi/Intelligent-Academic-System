import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireTeacher } from "./teacher.middleware";
import { recordAttendanceSchema } from "./attendance.validator";
import { TeacherController } from "./teacher.controller";

export const teacherRoutes = new Hono<AppEnv>();

// Enforce teacher specialization (admins permitted)
teacherRoutes.use("*", requireTeacher);

// GET /employee/teacher/sections
teacherRoutes.get("/sections", TeacherController.getSections);

// GET /employee/teacher/attendance
const queryTeacherAttendanceSchema = z.object({
  courseId: z.string().optional(),
  studentId: z.string().optional(),
  date: z.string().optional(),
});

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
const gradeSubmissionSchema = z.object({
  examId: z.string().uuid(),
  studentId: z.string().uuid(),
  marksObtained: z.number().min(0),
  grade: z.string().max(5).optional(),
  remarks: z.string().max(255).optional(),
  isAbsent: z.boolean().default(false),
});

teacherRoutes.post(
  "/gradebook",
  zValidator("json", gradeSubmissionSchema),
  TeacherController.submitGrade
);

// Question Paper Authoring (Course Teachers only; blocked for TAs/Lab Instructors)
const createQuestionPaperSchema = z.object({
  examId: z.string().uuid(),
  subjectId: z.string().uuid(),
  filePath: z.string().min(1).max(512),
  contentHash: z.string().max(128).optional(),
  version: z.number().int().positive().optional(),
});

const updateQuestionPaperSchema = z.object({
  filePath: z.string().min(1).max(512).optional(),
  contentHash: z.string().max(128).optional(),
});

teacherRoutes.get("/question-papers", TeacherController.getQuestionPapers);
teacherRoutes.post(
  "/question-papers",
  zValidator("json", createQuestionPaperSchema),
  TeacherController.createQuestionPaper
);
teacherRoutes.patch(
  "/question-papers/:id",
  zValidator("json", updateQuestionPaperSchema),
  TeacherController.updateQuestionPaper
);
teacherRoutes.post(
  "/question-papers/:id/submit",
  TeacherController.submitQuestionPaper
);
