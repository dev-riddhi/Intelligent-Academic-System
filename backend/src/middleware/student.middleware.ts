import { Context, Next } from "hono";
import { AppEnv } from "./auth.middleware";

/**
 * Middleware restricting access to users with the 'student' or 'admin' role.
 */
export const requireStudent = async (c: Context<AppEnv>, next: Next) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ success: false, error: "Unauthorized: Session missing" }, 401);
  }

  if (user.role !== "student" && user.role !== "admin") {
    return c.json(
      {
        success: false,
        error: `Forbidden: Student privileges required. Current role: '${user.role}'`,
      },
      403
    );
  }

  await next();
};
