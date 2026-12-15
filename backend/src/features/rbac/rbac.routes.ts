import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { AdminDepartmentsController } from "../admin/departments/departments.controller";
import {
  createDepartmentSchema,
  createProgramSchema,
  updateDepartmentSchema,
  updateProgramSchema,
} from "../admin/departments/academic.validator";
import { AuthController } from "../auth/auth.controller";
import { RbacController } from "./rbac.controller";

export const rbacRouter = new Hono<AppEnv>();

const assignEmployeeRoleSchema = z.object({
  employeeId: z.string().uuid(),
  roleId: z.string().uuid(),
  departmentId: z.string().uuid().nullable().optional(),
});

// GET /api/v1/me/permissions
rbacRouter.get("/me/permissions", requireAuth, AuthController.mePermissions);

// /api/v1/departments
rbacRouter.get("/departments", requireAuth, RbacController.listScopedDepartments);
rbacRouter.get(
  "/departments/:id",
  requireAuth,
  requireRole(
    [
      "SUPER_ADMIN",
      "REGISTRAR",
      "EXAM_CONTROLLER",
      "ACCOUNTS",
      "DEAN",
      "HOD",
      "COORDINATOR",
      "FACULTY",
    ],
    {
      scope: "department",
      resolveScope: (c) => ({ departmentId: c.req.param("id") }),
    }
  ),
  AdminDepartmentsController.getDepartmentById
);
rbacRouter.post(
  "/departments",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  zValidator("json", createDepartmentSchema),
  AdminDepartmentsController.createDepartment
);
rbacRouter.patch(
  "/departments/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  zValidator("json", updateDepartmentSchema),
  AdminDepartmentsController.updateDepartment
);
rbacRouter.delete(
  "/departments/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  AdminDepartmentsController.deleteDepartment
);

// /api/v1/programs
rbacRouter.get("/programs", requireAuth, AdminDepartmentsController.listPrograms);
rbacRouter.get(
  "/programs/:id",
  requireAuth,
  requireRole(
    [
      "SUPER_ADMIN",
      "REGISTRAR",
      "EXAM_CONTROLLER",
      "ACCOUNTS",
      "DEAN",
      "HOD",
      "COORDINATOR",
      "FACULTY",
      "STUDENT",
    ],
    {
      scope: "program",
      resolveScope: (c) => ({ programId: c.req.param("id") }),
    }
  ),
  AdminDepartmentsController.getProgramById
);
rbacRouter.post(
  "/programs",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  zValidator("json", createProgramSchema),
  AdminDepartmentsController.createProgram
);
rbacRouter.patch(
  "/programs/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  zValidator("json", updateProgramSchema),
  AdminDepartmentsController.updateProgram
);
rbacRouter.delete(
  "/programs/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  AdminDepartmentsController.deleteProgram
);

// /api/v1/role-assignments (backed by employee_roles)
rbacRouter.get(
  "/role-assignments",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  RbacController.listRoleAssignments
);
rbacRouter.post(
  "/role-assignments",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  zValidator("json", assignEmployeeRoleSchema),
  RbacController.assignRole
);
rbacRouter.delete(
  "/role-assignments/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "REGISTRAR"]),
  RbacController.revokeRole
);
