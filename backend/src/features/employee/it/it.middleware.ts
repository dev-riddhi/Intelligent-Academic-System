import { createMiddleware } from "hono/factory";
import { AppEnv } from "../../../middleware/auth.middleware";
import { getEmployeeAccess } from "../employee-access.helper";

export const requireITAccess = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ success: false, error: "Unauthorized" }, 401);
  }
  const { accessibleFeatures } = await getEmployeeAccess(user);
  if (!accessibleFeatures.includes("it")) {
    return c.json(
      { success: false, error: "Forbidden: IT feature access required" },
      403
    );
  }
  await next();
});
