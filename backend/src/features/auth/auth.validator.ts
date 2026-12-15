import { z } from "zod";
import { EMPLOYEE_TYPES } from "../../middleware/auth.middleware";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["admin", "employee", "student"]).optional(),
  employeeType: z
    .enum(EMPLOYEE_TYPES as unknown as [string, ...string[]])
    .optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
