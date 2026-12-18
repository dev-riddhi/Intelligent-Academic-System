import { beforeAll, describe, expect, it } from "vitest";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

describe("Admin settings and accreditation", () => {
  let adminToken: string;
  beforeAll(async () => {
    adminToken = (await loginAdmin()).accessToken;
  });

  it("denies both features to teachers without their permissions", async () => {
    const teacher = await loginAs("teacher@academia.edu", "SecurePassword123!");
    const auth = "Bearer " + teacher.accessToken;
    await api().get("/api/v1/admin/settings").set("Authorization", auth).expect(403);
    await api().patch("/api/v1/admin/settings").set("Authorization", auth).send({}).expect(403);
    await api().get("/api/v1/admin/accreditation").set("Authorization", auth).expect(403);
  });

  it("GET /api/v1/admin/accreditation returns compliance standards", async () => {
    const res = await api()
      .get("/api/v1/admin/accreditation")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(["FULLY_ACCREDITED", "IN_REVIEW"]).toContain(res.body.data.status);
    expect(Array.isArray(res.body.data.standards)).toBe(true);
    expect(res.body.data.standards.length).toBe(4);
  });

  it("GET & PATCH /api/v1/admin/settings updates policies", async () => {
    const origRes = await api()
      .get("/api/v1/admin/settings")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(origRes.status).toBe(200);
    expect(origRes.body.data).not.toHaveProperty("allowSelfRegistration");
    const originalMandate = origRes.body.data.attendanceMandatePercent;

    const patchRes = await api()
      .patch("/api/v1/admin/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ attendanceMandatePercent: 90, allowSelfRegistration: true });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data).not.toHaveProperty("allowSelfRegistration");
    expect(patchRes.body.data.attendanceMandatePercent).toBe(90);

    // Restore
    await api()
      .patch("/api/v1/admin/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ attendanceMandatePercent: originalMandate });
  });
});
