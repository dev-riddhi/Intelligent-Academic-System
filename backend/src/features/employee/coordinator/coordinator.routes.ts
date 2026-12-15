import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db } from "../../../db/index";
import { subjects } from "../../../db/schema/index";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import { CoordinatorController } from "./coordinator.controller";

export const coordinatorRoutes = new Hono<AppEnv>();

coordinatorRoutes.use(
  "*",
  requireEmployeeType("program_coordinator", "hod")
);

const createRoutineSchema = z
  .object({
    classId: z.string().uuid(),
    subjectId: z.string().uuid(),
    facultyId: z.string().uuid(),
    academicYearId: z.string().uuid(),
    roomId: z.string().uuid().optional(),
    dayOfWeek: z.enum([
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
      "SUNDAY",
    ]),
    startTime: z.string().min(5),
    endTime: z.string().min(5),
    roomNumber: z.string().max(50).optional(),
  })
  .refine((d) => d.endTime > d.startTime, {
    message: "endTime must be after startTime",
    path: ["endTime"],
  });

coordinatorRoutes.get("/routines", CoordinatorController.listRoutines);
coordinatorRoutes.post(
  "/routines",
  requireRole(["SUPER_ADMIN", "HOD", "COORDINATOR"], {
    scope: "department",
    resolveScope: async (c) => {
      const body = (await c.req.json()) as { subjectId?: string };
      if (!body.subjectId) return {};
      const sub = await db.query.subjects.findFirst({
        where: eq(subjects.id, body.subjectId),
      });
      return { departmentId: sub?.departmentId };
    },
  }),
  zValidator("json", createRoutineSchema),
  CoordinatorController.createRoutine
);
coordinatorRoutes.post(
  "/routines/:id/submit",
  CoordinatorController.submitRoutine
);
coordinatorRoutes.get("/registrations", CoordinatorController.listRegistrations);
coordinatorRoutes.post(
  "/registrations/:id/approve",
  CoordinatorController.approveRegistration
);
coordinatorRoutes.post(
  "/registrations/:id/drop",
  CoordinatorController.dropRegistration
);
