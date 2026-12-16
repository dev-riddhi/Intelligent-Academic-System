import { Context, Next } from "hono";
import { AppEnv } from "./auth.middleware";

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

export const requireEmployeePermission = (permission: string) => {
  return async (c: Context<AppEnv>, next: Next) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ success: false, error: "Unauthorized: Session missing" }, 401);
    }

    if (user.role === "admin") {
      await next();
      return;
    }

    if (user.role !== "employee") {
      return c.json(
        { success: false, error: "Forbidden: Employee privileges required" },
        403
      );
    }

    if (!user.permissions?.includes(permission)) {
      return c.json(
        {
          success: false,
          error: `Forbidden: The '${permission}' permission is required`,
        },
        403
      );
    }

    await next();
  };
};
