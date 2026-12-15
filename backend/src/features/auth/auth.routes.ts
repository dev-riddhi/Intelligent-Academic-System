import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
  requireAuth,
  requireRefreshAuth,
  AppEnv,
} from "../../middleware/auth.middleware";
import { AuthController } from "./auth.controller";
import { loginSchema, refreshTokenSchema } from "./auth.validator";

export const authRoutes = new Hono<AppEnv>();

// POST /auth/login
authRoutes.post("/login", zValidator("json", loginSchema), AuthController.login);

// POST /auth/refresh
authRoutes.post(
  "/refresh",
  zValidator("json", refreshTokenSchema),
  requireRefreshAuth,
  AuthController.refresh
);

// POST /auth/logout
authRoutes.post(
  "/logout",
  zValidator("json", refreshTokenSchema),
  requireRefreshAuth,
  AuthController.logout
);

// GET /auth/me
authRoutes.get("/me", requireAuth, AuthController.me);

// GET /auth/me/permissions
authRoutes.get("/me/permissions", requireAuth, AuthController.mePermissions);
