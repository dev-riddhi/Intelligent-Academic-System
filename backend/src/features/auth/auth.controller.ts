import { Context } from "hono";
import { AppEnv } from "../../middleware/auth.middleware";
import { AuthService } from "./auth.service";
import { ChangePasswordInput } from "./auth.validator";

export class AuthController {
  static async login(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const result = await AuthService.login(data);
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

  static async changePassword(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as ChangePasswordInput;
    await AuthService.changePassword(user.id, data);
    return c.json({
      success: true,
      message: "Password updated successfully",
    });
  }
}
