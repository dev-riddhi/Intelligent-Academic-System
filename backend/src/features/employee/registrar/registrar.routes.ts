import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { RegistrarController } from "./registrar.controller";

export const registrarRoutes = new Hono<AppEnv>();

registrarRoutes.use("*", requireEmployeeType("registrar", "vc", "pro_vc"));

const roomSchema = z.object({
  building: z.string().min(1).max(100),
  roomNumber: z.string().min(1).max(50),
  capacity: z.number().int().positive(),
  roomType: z
    .enum(["CLASSROOM", "LAB", "EXAM_HALL", "AUDITORIUM"])
    .default("CLASSROOM"),
  isAvailable: z.boolean().default(true),
});

const enrollmentSchema = z.object({
  studentId: z.string().uuid(),
  programId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  semesterId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
  enrollmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
});

const confirmRegistrationSchema = z.object({
  status: z.enum(["REGISTERED", "CREDIT_TRANSFERRED"]).default("REGISTERED"),
  remarks: z.string().max(255).optional(),
});

registrarRoutes.get("/rooms", RegistrarController.listRooms);
registrarRoutes.post(
  "/rooms",
  zValidator("json", roomSchema),
  RegistrarController.createRoom
);
registrarRoutes.get("/academic-years", RegistrarController.listAcademicYears);
registrarRoutes.get("/enrollments", RegistrarController.listEnrollments);
registrarRoutes.post(
  "/enrollments",
  zValidator("json", enrollmentSchema),
  RegistrarController.createEnrollment
);
registrarRoutes.get("/registrations", RegistrarController.listRegistrations);
registrarRoutes.post(
  "/registrations/:id/confirm",
  zValidator("json", confirmRegistrationSchema),
  RegistrarController.confirmRegistration
);
