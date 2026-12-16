import { createMiddleware } from "hono/factory";
import { AppEnv } from "../../../middleware/auth.middleware";
import { getEmployeeAccess } from "../employee-access.helper";

export const requireAccountsAccess = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ success: false, error: "Unauthorized" }, 401);
  }
  const { accessibleFeatures } = await getEmployeeAccess(user);
  if (!accessibleFeatures.includes("accounts")) {
    return c.json(
      { success: false, error: "Forbidden: Accounts feature access required" },
      403
    );
  }
  await next();
});
