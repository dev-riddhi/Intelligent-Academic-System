import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "./auth.middleware";
import { getEmployeeAccess } from "../features/employee/employee-access.helper";

export const requireEmployee: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = c.get("user");
  if (user.role === "admin") return next();
  if (user.role !== "employee") {
    return c.json({ success: false, error: "Staff access required" }, 403);
  }
  c.set("user", { ...user, ...await getEmployeeAccess(user.id) });
  return next();
};

export function requireEmployeePermission(permission: string, fallbackPermission?: string): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = c.get("user");
    if (
      user.role === "admin" ||
      user.permissions?.includes(permission) ||
      (fallbackPermission && user.permissions?.includes(fallbackPermission))
    ) {
      return next();
    }
    return c.json({ success: false, error: "Missing permission " + permission }, 403);
  };
}

export function requireModule(module: string, fallbackModule?: string): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const method = c.req.method;
    const action = method === "GET" || method === "HEAD" ? "read"
      : method === "DELETE" && (module === "users" || fallbackModule === "users") ? "delete" : "write";
    return requireEmployeePermission(
      module + ":" + action,
      fallbackModule ? fallbackModule + ":" + action : undefined
    )(c, next);
  };
}
