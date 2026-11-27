import { createAdaptorServer } from "@hono/node-server";
import supertest from "supertest";
import { app } from "../../src/app";
import { env } from "../../src/config/env";

// Ensure test mode
process.env.NODE_ENV = "test";

export const testServer = createAdaptorServer({ fetch: app.fetch });

export const api = () => supertest(testServer);

export async function loginAs(
  email: string,
  password: string,
  role?: "admin" | "employee" | "student",
  employeeType?: "teacher" | "it" | "accounts" | "staff"
) {
  const res = await api()
    .post("/api/v1/auth/login")
    .send({ email, password, role, employeeType });

  if (res.status !== 200 || !res.body?.data?.tokens?.accessToken) {
    throw new Error(
      `Failed to login as ${email}: status=${res.status} body=${JSON.stringify(res.body)}`
    );
  }

  return {
    user: res.body.data.user,
    accessToken: res.body.data.tokens.accessToken as string,
    refreshToken: res.body.data.tokens.refreshToken as string,
  };
}

export async function loginAdmin() {
  return loginAs(env.ADMIN_EMAIL, env.ADMIN_PASSWORD, "admin");
}
