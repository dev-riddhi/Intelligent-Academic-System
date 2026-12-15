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

  if (user.role !== "employee" && user.role !== "admin") {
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

    // Admins bypass specialization constraints
    if (user.role === "admin") {
      return await next();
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

/**
 * Middleware enforcing fine-grained RBAC permissions (loaded from user_roles + role_permissions).
 * Admins and VC/Pro-VC executive heads bypass granular permission checks.
 */
export const requirePermission = (...permissionCodes: string[]) => {
  return async (c: Context<AppEnv>, next: Next) => {
    const user = c.get("user");
    if (!user) {
      return c.json(
        { success: false, error: "Unauthorized: Session missing" },
        401
      );
    }

    if (
      user.role === "admin" ||
      user.employeeType === "vc" ||
      user.employeeType === "pro_vc"
    ) {
      return await next();
    }

    const userPermissions = user.permissions ?? [];
    const hasPermission = permissionCodes.some((code) =>
      userPermissions.includes(code)
    );

    if (!hasPermission) {
      return c.json(
        {
          success: false,
          error: `Forbidden: Missing required permission [${permissionCodes.join(", ")}]`,
        },
        403
      );
    }

    await next();
  };
};

