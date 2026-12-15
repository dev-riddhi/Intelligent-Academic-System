import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db } from "../../../db/index";
import { subjects, timetables } from "../../../db/schema/index";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import { HodController } from "./hod.controller";

export const hodRoutes = new Hono<AppEnv>();

hodRoutes.use("*", requireEmployeeType("hod", "dean", "vc", "pro_vc"));

const assignFacultySchema = z.object({
  employeeId: z.string().uuid(),
  subjectId: z.string().uuid(),
  classId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  assignmentRole: z
    .enum(["PRIMARY_FACULTY", "CO_FACULTY", "TA", "LAB_INSTRUCTOR"])
    .default("PRIMARY_FACULTY"),
  isPrimary: z.boolean().default(true),
});

hodRoutes.get("/assignments", HodController.listAssignments);
hodRoutes.post(
  "/assignments",
  requireRole(["SUPER_ADMIN", "DEAN", "HOD"], {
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
  zValidator("json", assignFacultySchema),
  HodController.createAssignment
);
hodRoutes.get(
  "/routines",
  requireRole(["SUPER_ADMIN", "DEAN", "HOD"], { scope: "department" }),
  HodController.listRoutines
);
hodRoutes.post(
  "/routines/:id/approve",
  requireRole(["SUPER_ADMIN", "DEAN", "HOD"], {
    scope: "department",
    resolveScope: async (c) => {
      const rt = await db.query.timetables.findFirst({
        where: eq(timetables.id, c.req.param("id")!),
        with: { subject: true },
      });
      return { departmentId: rt?.subject?.departmentId };
    },
  }),
  HodController.approveRoutine
);
hodRoutes.post(
  "/routines/:id/reject",
  requireRole(["SUPER_ADMIN", "DEAN", "HOD"], {
    scope: "department",
    resolveScope: async (c) => {
      const rt = await db.query.timetables.findFirst({
        where: eq(timetables.id, c.req.param("id")!),
        with: { subject: true },
      });
      return { departmentId: rt?.subject?.departmentId };
    },
  }),
  HodController.rejectRoutine
);
hodRoutes.get("/credit-transfers", HodController.listCreditTransfers);
