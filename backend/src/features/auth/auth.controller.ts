import { Context } from "hono";
import { AppEnv } from "../../middleware/auth.middleware";
import { AuthService } from "./auth.service";

export class AuthController {
  static async login(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const forwardedFor = c.req.header("x-forwarded-for");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      c.req.header("x-real-ip")?.trim() ||
      undefined;
    const userAgent = c.req.header("user-agent") || undefined;

    const result = await AuthService.login(data, { ipAddress, userAgent });
    return c.json({
      success: true,
      data: result,
    });
  }

  static async refresh(c: Context<AppEnv>) {
    const { refreshToken } = c.req.valid("json" as never) as {
      refreshToken: string;
    };
    const result = await AuthService.refreshAccessToken(refreshToken);
    return c.json({
      success: true,
      data: result,
    });
  }

  static async logout(c: Context<AppEnv>) {
    const { refreshToken } = c.req.valid("json" as never) as {
      refreshToken: string;
    };
    await AuthService.revokeRefreshToken(refreshToken);
    return c.json({
      success: true,
      message: "Logged out successfully",
    });
  }

  static async me(c: Context<AppEnv>) {
    const user = c.get("user");
    return c.json({
      success: true,
      data: user,
    });
  }

  static async mePermissions(c: Context<AppEnv>) {
    const user = c.get("user");
    const rbac = await AuthService.loadUserRbacContext(user.id);
    const { getEffectiveRoleAssignments } = await import(
      "../../middleware/rbac.middleware"
    );
    const effective = getEffectiveRoleAssignments({
      ...user,
      roleAssignments: rbac.roleAssignments,
    });
    const roles = Array.from(new Set(effective.map((a) => a.role)));

    return c.json({
      success: true,
      data: {
        userId: user.id,
        roles,
        permissions: rbac.permissions,
        roleAssignments: effective,
      },
    });
  }
}
