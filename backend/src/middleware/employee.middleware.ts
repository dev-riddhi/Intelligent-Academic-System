import { Context, Next } from "hono";
import { AppEnv, EmployeeType } from "./auth.middleware";

/**
 * Middleware restricting access to users with the 'employee' or 'admin' role.
 */
export const requireEmployee = async (c: Context<AppEnv>, next: Next) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ success: false, error: "Unauthorized: Session missing" }, 401);
  }

  if (user.role !== "employee") {
    return c.json(
      {
        success: false,
        error: `Forbidden: Employee privileges required. Current role: '${user.role}'`,
      },
      403
    );
  }

  await next();
};

/**
 * Middleware restricting employee features to specific operational types (teacher, it, accounts).
 * Admins are permitted by default across employee features.
 */
export const requireEmployeeType = (...allowedTypes: EmployeeType[]) => {
  return async (c: Context<AppEnv>, next: Next) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ success: false, error: "Unauthorized: Session missing" }, 401);
    }

    if (user.role !== "employee") {
      return c.json(
        { success: false, error: "Forbidden: Employee privileges required" },
        403
      );
    }

    if (!user.employeeType || !allowedTypes.includes(user.employeeType)) {
      return c.json(
        {
          success: false,
          error: `Forbidden: Restricted to employee specialization [${allowedTypes.join(", ")}]. Current specialization: '${user.employeeType || "general"}'`,
        },
        403
      );
    }

    await next();
  };
};

export const requireTeacher = requireEmployeeType("teacher");
export const requireIT = requireEmployeeType("it");
export const requireAccounts = requireEmployeeType("accounts");
