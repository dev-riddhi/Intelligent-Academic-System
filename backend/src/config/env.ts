import * as dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(8000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().default("super-secret-academic-jwt-key-2026-development"),
  JWT_REFRESH_SECRET: z.string().default("super-secret-academic-refresh-jwt-key-2026-development"),
  JWT_ACCESS_EXPIRY: z.string().default("15m"),
  JWT_REFRESH_EXPIRY: z.string().default("7d"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),

  // Admin Seed Credentials
  ADMIN_EMAIL: z.string().email().default("admin@academia.edu"),
  ADMIN_PASSWORD: z.string().min(6).default("Admin@123456"),
  ADMIN_USERNAME: z.string().default("admin_dean"),
  ADMIN_FIRST_NAME: z.string().default("Arthur"),
  ADMIN_LAST_NAME: z.string().default("Pendelton"),
});

const parsedEnv = envSchema.safeParse({
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || process.env.DATABASE_X_URL,
});

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:", parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;
