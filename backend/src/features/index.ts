import { Hono } from "hono";
import { authRoutes } from "./auth/index";
import { adminRouter } from "./admin/index";
import { employeeRouter } from "./employee/index";
import { studentRouter } from "./student/index";
import { rbacRouter } from "./rbac/rbac.routes";

export const apiRouter = new Hono();

// Health check
apiRouter.get("/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "Intelligent Academic System Backend (Hono + Drizzle)",
    version: "2.0.0",
  });
});

// 1. Core Authentication Feature
apiRouter.route("/auth", authRoutes);

// 2. Scoped RBAC & Academic Hierarchy Endpoints (/me/permissions, /faculties, /departments, /programs, /role-assignments)
apiRouter.route("/", rbacRouter);

// 2. Role-Grouped Feature Domains
apiRouter.route("/admin", adminRouter);
apiRouter.route("/employee", employeeRouter);
apiRouter.route("/student", studentRouter);
