import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { CoeController } from "./coe.controller";

export const coeRoutes = new Hono<AppEnv>();

coeRoutes.use("*", requireEmployeeType("coe"));

const createExamSchema = z
  .object({
    subjectId: z.string().uuid(),
    academicYearId: z.string().uuid(),
    name: z.string().min(1).max(100),
    examType: z.enum(["MIDTERM", "FINAL", "QUIZ", "ASSIGNMENT", "PRACTICAL"]),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
    totalMarks: z.number().positive(),
    passingMarks: z.number().nonnegative(),
  })
  .refine((d) => d.passingMarks <= d.totalMarks, {
    message: "passingMarks cannot exceed totalMarks",
    path: ["passingMarks"],
  });

const createScheduleSchema = z
  .object({
    examId: z.string().uuid(),
    classId: z.string().uuid().optional(),
    roomId: z.string().uuid().optional(),
    invigilatorId: z.string().uuid().optional(),
    examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
    startTime: z.string().min(5),
    endTime: z.string().min(5),
  })
  .refine((d) => d.endTime > d.startTime, {
    message: "endTime must be after startTime",
    path: ["endTime"],
  });

const assignModerationSchema = z
  .object({
    departmentId: z.string().uuid(),
    academicYearId: z.string().uuid(),
    examId: z.string().uuid().optional(),
    employeeId: z.string().uuid().optional(),
    externalName: z.string().max(150).optional(),
    externalEmail: z.string().email().optional(),
    externalInstitution: z.string().max(150).optional(),
    role: z
      .enum(["INTERNAL_MODERATOR", "EXTERNAL_EXAMINER"])
      .default("INTERNAL_MODERATOR"),
  })
  .refine((d) => Boolean(d.employeeId || d.externalName), {
    message: "Either employeeId or externalName must be provided",
  });

const issueAdmitCardSchema = z.object({
  studentId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  semesterId: z.string().uuid(),
  attendanceCleared: z.boolean().default(true),
});

coeRoutes.get("/exams", CoeController.listExams);
coeRoutes.post(
  "/exams",
  zValidator("json", createExamSchema),
  CoeController.createExam
);
coeRoutes.post("/exams/:id/verify", CoeController.verifyExam);
coeRoutes.post("/exams/:id/publish", CoeController.publishExamResults);

coeRoutes.get("/schedules", CoeController.listSchedules);
coeRoutes.post(
  "/schedules",
  zValidator("json", createScheduleSchema),
  CoeController.createSchedule
);
coeRoutes.post("/schedules/:id/publish", CoeController.publishSchedule);

coeRoutes.get("/moderation-committee", CoeController.listModerationCommittee);
coeRoutes.post(
  "/moderation-committee",
  zValidator("json", assignModerationSchema),
  CoeController.assignModerationMember
);

coeRoutes.get("/question-papers", CoeController.listQuestionPapers);
coeRoutes.post(
  "/question-papers/:id/approve",
  CoeController.approveQuestionPaper
);
coeRoutes.post(
  "/question-papers/:id/publish",
  CoeController.publishQuestionPaper
);

coeRoutes.get("/admit-cards", CoeController.listAdmitCards);
coeRoutes.post(
  "/admit-cards/issue",
  zValidator("json", issueAdmitCardSchema),
  CoeController.issueAdmitCard
);
