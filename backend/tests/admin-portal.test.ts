import { beforeAll, describe, it } from "vitest";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

describe("Dedicated admin portal routes", () => {
  let admin: string;
  let teacher: string;
  beforeAll(async () => {
    admin = "Bearer " + (await loginAdmin()).accessToken;
    teacher = "Bearer " + (await loginAs("teacher@academia.edu", "SecurePassword123!")).accessToken;
  });

  it.each([
    "exams", "exams/options", "marks", "marks/options", "notes", "notes/classes",
    "notes/options", "fees", "payroll", "infrastructure", "security", "tickets",
  ])("serves /admin/%s only to administrators", async path => {
    const url = "/api/v1/admin/" + path;
    await api().get(url).set("Authorization", admin).expect(200);
    await api().get(url).set("Authorization", teacher).expect(403);
    await api().get(url).expect(401);
  });

  it("keeps teacher permissions scoped to the employee routes", async () => {
    await api().get("/api/v1/employee/exams").set("Authorization", teacher).expect(200);
    for (const path of ["exams", "marks", "notes", "notes/upload", "fees", "tickets"]) {
      await api().post("/api/v1/admin/" + path).set("Authorization", teacher).send({}).expect(403);
    }
    await api().get("/api/v1/admin/notes/missing/file").set("Authorization", teacher).expect(403);
  });

  it.each(["sections", "my-timetable", "ledgers"])("does not expose /admin/%s", async path => {
    await api().get("/api/v1/admin/" + path).set("Authorization", admin).expect(404);
  });
});
