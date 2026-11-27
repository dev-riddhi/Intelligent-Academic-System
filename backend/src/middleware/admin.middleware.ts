import { Context, Next } from "hono";
import { AppEnv } from "./auth.middleware";

/**
 * Middleware restricting access strictly to users with the 'admin' role.
 */
export const requireAdmin = async (c: Context<AppEnv>, next: Next) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ success: false, error: "Unauthorized: Session missing" }, 401);
  }

  if (user.role !== "admin") {
    return c.json(
      {
        success: false,
        error: `Forbidden: Administrator privileges required. Current role: '${user.role}'`,
      },
      403
    );
  }

  await next();
};
