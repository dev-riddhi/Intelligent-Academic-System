import { describe, it, expect } from "vitest";
import { api } from "./helpers/testClient";

describe("System & Health Endpoints", () => {
  it("GET / returns API welcome payload", async () => {
    const res = await api().get("/");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      message: "Welcome to Intelligent Academic System API",
      docs: "/api/v1/health",
    });
  });

  it("GET /api/v1/health returns ok status and version", async () => {
    const res = await api().get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.version).toBe("2.0.0");
    expect(typeof res.body.timestamp).toBe("string");
  });

  it("GET /api/v1/unknown-route returns 404 JSON error", async () => {
    const res = await api().get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain("Not Found");
  });
});
