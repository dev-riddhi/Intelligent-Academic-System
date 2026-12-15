import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import { DeanController } from "./dean.controller";

export const deanRoutes = new Hono<AppEnv>();

deanRoutes.use("*", requireEmployeeType("dean", "vc", "pro_vc"));

deanRoutes.get(
  "/overview",
  requireRole(["SUPER_ADMIN", "DEAN"], { scope: "faculty" }),
  DeanController.getOverview
);
deanRoutes.get("/curriculums", DeanController.listCurriculums);
