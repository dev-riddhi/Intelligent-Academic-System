import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  departments,
  programs,
  courses,
  academicYears,
  users,
  roles,
} from "../src/db/schema/index";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

describe("Admin Domain Endpoints (/api/v1/admin)", () => {
  const suffix = Date.now();
  let adminToken = "";
  let studentToken = "";
  let employeeToken = "";

  // Created IDs for cleanup safety
  let createdDeptId: string | null = null;
  let createdProgramId: string | null = null;
  let createdCourseId: string | null = null;
  let createdYearId: string | null = null;
  let createdEmpUserId: string | null = null;
  let createdRoleId: string | null = null;
  let createdStuUserId: string | null = null;
  let fallbackDeptId = "";

  beforeAll(async () => {
    const admin = await loginAdmin();
    adminToken = admin.accessToken;

    const stu = await loginAs("student@academia.edu", "SecurePassword123!");
    studentToken = stu.accessToken;

    const emp = await loginAs(
      "teacher@academia.edu",
      "SecurePassword123!"
    );
    employeeToken = emp.accessToken;

    const existingDept = await db.query.departments.findFirst();
    if (existingDept) {
      fallbackDeptId = existingDept.id;
    } else {
      const [d] = await db
        .insert(departments)
        .values({ name: `Fallback Dept ${suffix}`, code: `FB${suffix.toString().slice(-4)}` })
        .returning();
      fallbackDeptId = d.id;
    }
  });

  afterAll(async () => {
    if (createdStuUserId) {
      await db.delete(users).where(eq(users.id, createdStuUserId)).catch(() => {});
    }
    if (createdEmpUserId) {
      await db.delete(users).where(eq(users.id, createdEmpUserId)).catch(() => {});
    }
    if (createdRoleId) {
      await db.delete(roles).where(eq(roles.id, createdRoleId)).catch(() => {});
    }
    if (createdCourseId) {
      await db.delete(courses).where(eq(courses.id, createdCourseId)).catch(() => {});
    }
    if (createdProgramId) {
      await db.delete(programs).where(eq(programs.id, createdProgramId)).catch(() => {});
    }
    if (createdYearId) {
      await db
        .delete(academicYears)
        .where(eq(academicYears.id, createdYearId))
        .catch(() => {});
    }
    if (createdDeptId) {
      await db
        .delete(departments)
        .where(eq(departments.id, createdDeptId))
        .catch(() => {});
    }
  });

  describe("Authorization Guards", () => {
    it("returns 401 when unauthenticated", async () => {
      const res = await api().get("/api/v1/admin/dashboard/stats");
      expect(res.status).toBe(401);
    });

    it("returns 403 for student role", async () => {
      const res = await api()
        .get("/api/v1/admin/dashboard/stats")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(403);
    });

    it("returns 403 for employee role", async () => {
      const res = await api()
        .get("/api/v1/admin/users")
        .set("Authorization", `Bearer ${employeeToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe("Dashboard (/api/v1/admin/dashboard)", () => {
    it("GET /api/v1/admin/dashboard/stats returns KPIs", async () => {
      const res = await api()
        .get("/api/v1/admin/dashboard/stats")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.totalStudents).toBe("number");
      expect(typeof res.body.data.totalFaculty).toBe("number");
      expect(typeof res.body.data.totalCourses).toBe("number");
      expect(typeof res.body.data.totalDepartments).toBe("number");
      expect(res.body.data.dailyAttendanceRate).toMatch(/%$/);
    });

    it("GET /api/v1/admin/dashboard/metrics returns institutional metrics", async () => {
      const res = await api()
        .get("/api/v1/admin/dashboard/metrics")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.retentionRate).toBeTruthy();
      expect(res.body.data.studentFacultyRatio).toBeTruthy();
    });
  });

  describe("Departments, Programs, Courses & Academic Years (/api/v1/admin)", () => {
    it("creates, lists, reads, updates Department", async () => {
      const createRes = await api()
        .post("/api/v1/admin/departments")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: `Test Robotics Dept ${suffix}`,
          code: `ROB${suffix.toString().slice(-4)}`,
          description: "Autonomous Robotics",
        });

      expect(createRes.status).toBe(201);
      createdDeptId = createRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/admin/departments")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((d: any) => d.id === createdDeptId)).toBe(true);

      const getRes = await api()
        .get(`/api/v1/admin/departments/${createdDeptId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.data.id).toBe(createdDeptId);

      const patchRes = await api()
        .patch(`/api/v1/admin/departments/${createdDeptId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ description: "Updated Robotics Division" });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.description).toBe("Updated Robotics Division");
    });

    it("creates, lists, reads, updates Program", async () => {
      const createRes = await api()
        .post("/api/v1/admin/programs")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          departmentId: createdDeptId!,
          name: `B.Tech Robotics ${suffix}`,
          code: `BTR${suffix.toString().slice(-4)}`,
          durationYears: 4,
        });

      expect(createRes.status).toBe(201);
      createdProgramId = createRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/admin/programs")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((p: any) => p.id === createdProgramId)).toBe(true);

      const getRes = await api()
        .get(`/api/v1/admin/programs/${createdProgramId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);

      const patchRes = await api()
        .patch(`/api/v1/admin/programs/${createdProgramId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ durationYears: 2.5 });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.durationYears).toBe(2.5);

      const invalidDurationRes = await api()
        .patch(`/api/v1/admin/programs/${createdProgramId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ durationYears: 2.6 });
      expect(invalidDurationRes.status).toBe(400);
    });

    it("creates, lists, reads, updates Course", async () => {
      const createRes = await api()
        .post("/api/v1/admin/courses")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          departmentId: createdDeptId!,
          programId: createdProgramId!,
          name: `Kinematics ${suffix}`,
          code: `KIN${suffix.toString().slice(-4)}`,
          credits: 4,
        });

      expect(createRes.status).toBe(201);
      createdCourseId = createRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/admin/courses")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((c: any) => c.id === createdCourseId)).toBe(true);

      const getRes = await api()
        .get(`/api/v1/admin/courses/${createdCourseId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);

      const patchRes = await api()
        .patch(`/api/v1/admin/courses/${createdCourseId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ credits: 3 });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.credits).toBe(3);
    });

    it("creates, lists, reads, updates Academic Year", async () => {
      const createRes = await api()
        .post("/api/v1/admin/academic-years")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: `AY-Test-${suffix}`,
          startDate: "2028-08-01",
          endDate: "2029-05-31",
          isCurrent: false,
        });

      expect(createRes.status).toBe(201);
      createdYearId = createRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/admin/academic-years")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((y: any) => y.id === createdYearId)).toBe(true);

      const getRes = await api()
        .get(`/api/v1/admin/academic-years/${createdYearId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);

      const patchRes = await api()
        .patch(`/api/v1/admin/academic-years/${createdYearId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: `AY-Test-Updated-${suffix}` });
      expect(patchRes.status).toBe(200);
    });

    it("creates a batch with two semesters per program year", async () => {
      const createRes = await api()
        .post("/api/v1/admin/batches")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: `Robotics Batch ${suffix}`,
          programId: createdProgramId!,
          academicYearId: createdYearId!,
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.success).toBe(true);

      const batch = createRes.body.data;
      const expectedSemesters = batch.program.durationYears * 2;
      expect(batch.semesters).toHaveLength(expectedSemesters);

      const semestersRes = await api()
        .get(`/api/v1/admin/batches/semesters?batchId=${batch.id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(semestersRes.status).toBe(200);
      expect(semestersRes.body.data).toHaveLength(expectedSemesters);
      expect(semestersRes.body.data[0].number).toBe(1);
      expect(semestersRes.body.data[expectedSemesters - 1].number).toBe(expectedSemesters);

      const increaseDurationRes = await api()
        .patch(`/api/v1/admin/programs/${createdProgramId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ durationYears: 3.5 });
      expect(increaseDurationRes.status).toBe(200);

      const expandedBatchRes = await api()
        .patch(`/api/v1/admin/batches/${batch.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: `Expanded Robotics Batch ${suffix}` });
      expect(expandedBatchRes.status).toBe(200);
      expect(expandedBatchRes.body.data.semesters).toHaveLength(7);

      const reduceDurationRes = await api()
        .patch(`/api/v1/admin/programs/${createdProgramId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ durationYears: 2.5 });
      expect(reduceDurationRes.status).toBe(200);

      const reducedBatchRes = await api()
        .patch(`/api/v1/admin/batches/${batch.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ programId: createdProgramId });
      expect(reducedBatchRes.status).toBe(200);
      expect(reducedBatchRes.body.data.semesters).toHaveLength(expectedSemesters);

      const delRes = await api()
        .delete(`/api/v1/admin/batches/${batch.id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);
    });

    it("deletes Course, Program, Academic Year, and Department cleanly", async () => {
      const delCourse = await api()
        .delete(`/api/v1/admin/courses/${createdCourseId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delCourse.status).toBe(200);
      createdCourseId = null;

      const delProgram = await api()
        .delete(`/api/v1/admin/programs/${createdProgramId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delProgram.status).toBe(200);
      createdProgramId = null;

      const delYear = await api()
        .delete(`/api/v1/admin/academic-years/${createdYearId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delYear.status).toBe(200);
      createdYearId = null;

      const delDept = await api()
        .delete(`/api/v1/admin/departments/${createdDeptId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delDept.status).toBe(200);
      createdDeptId = null;
    });
  });

  describe("Users Directory Administration (/api/v1/admin/users)", () => {
    it("GET /api/v1/admin/users supports pagination, role filter, and search query q", async () => {
      const res = await api()
        .get("/api/v1/admin/users?userType=admin&page=1&limit=10")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.pagination).toMatchObject({ page: 1, limit: 10 });
    });

    it("performs full Employee lifecycle (POST -> GET -> PATCH -> DELETE -> 404)", async () => {
      const roleRes = await api()
        .post("/api/v1/admin/roles")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: `Lifecycle Role ${suffix}`, permissionIds: [] });
      expect(roleRes.status).toBe(201);
      createdRoleId = roleRes.body.data.id;

      const empRes = await api()
        .post("/api/v1/admin/users/employee")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          userName: `adm_emp_${suffix}`,
          email: `adm.emp.${suffix}@academia.edu`,
          password: "FacultyPassword123!",
          firstName: "Elena",
          lastName: "Tester",
          phoneNumber: "+1-555-013-8871",
          employeeCode: `ADM-FAC-${suffix}`,
          departmentId: fallbackDeptId,
          designation: "Assistant Professor",
          joiningDate: "2026-09-01",
          employmentType: "FULL_TIME",
          isFaculty: true,
          roleIds: [createdRoleId],
        });

      expect(empRes.status).toBe(201);
      expect(empRes.body.data.user.passwordHash).toBeUndefined();
      expect(empRes.body.data.roleIds).toEqual([createdRoleId]);
      expect(empRes.body.data.assignedRoles[0].name).toBe(`Lifecycle Role ${suffix}`);
      const empId = empRes.body.data.id;
      const empUserId = empRes.body.data.userId;
      createdEmpUserId = empUserId;

      // Search via GET /admin/users?q=
      const searchRes = await api()
        .get(`/api/v1/admin/users?q=${encodeURIComponent(`ADM-FAC-${suffix}`)}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data.some((u: any) => u.id === empUserId)).toBe(true);

      // Get by employee.id and by user.id
      const getByEmpId = await api()
        .get(`/api/v1/admin/users/employee/${empId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getByEmpId.status).toBe(200);
      expect(getByEmpId.body.data.roleIds).toEqual([createdRoleId]);

      const getByUserId = await api()
        .get(`/api/v1/admin/users/employee/${empUserId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getByUserId.status).toBe(200);

      // Update employee
      const patchRes = await api()
        .patch(`/api/v1/admin/users/employee/${empId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ designation: "Associate Professor" });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.designation).toBe("Associate Professor");

      // Delete employee (by userId, verifying AdminUsers.tsx compatibility!)
      const delRes = await api()
        .delete(`/api/v1/admin/users/employee/${empUserId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);
      createdEmpUserId = null;

      // Verify 404 after delete
      const afterDel = await api()
        .get(`/api/v1/admin/users/employee/${empId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(afterDel.status).toBe(404);
    });

    it("performs full Student lifecycle (POST -> GET -> PATCH -> DELETE -> 404)", async () => {
      const stuRes = await api()
        .post("/api/v1/admin/users/student")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          userName: `adm_stu_${suffix}`,
          email: `adm.stu.${suffix}@academia.edu`,
          password: "StudentPassword123!",
          firstName: "David",
          lastName: "Tester",
          phoneNumber: "+1-555-017-3829",
          studentCode: `ADM-CS-${suffix}`,
          rollNumber: `ADM-ROLL-${suffix}`,
          dateOfBirth: "2006-09-22",
          gender: "MALE",
          bloodGroup: "O+",
          guardianName: "Parent Tester",
          guardianPhone: "+1-555-017-3800",
          address: "Campus Dorm 1",
        });

      expect(stuRes.status).toBe(201);
      expect(stuRes.body.data.user.passwordHash).toBeUndefined();
      const stuId = stuRes.body.data.id;
      const stuUserId = stuRes.body.data.userId;
      createdStuUserId = stuUserId;

      const getRes = await api()
        .get(`/api/v1/admin/users/student/${stuUserId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.data.rollNumber).toBe(`ADM-ROLL-${suffix}`);

      const patchRes = await api()
        .patch(`/api/v1/admin/users/student/${stuId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ address: "Updated Hall 2" });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.address).toBe("Updated Hall 2");

      const delRes = await api()
        .delete(`/api/v1/admin/users/student/${stuUserId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);
      createdStuUserId = null;

      const afterDel = await api()
        .get(`/api/v1/admin/users/student/${stuId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(afterDel.status).toBe(404);
    });
  });

  describe("Backups (/api/v1/admin/backups)", () => {
    it("GET & POST /api/v1/admin/backups", async () => {
      const getRes = await api()
        .get("/api/v1/admin/backups")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);
      expect(Array.isArray(getRes.body.data)).toBe(true);

      const postRes = await api()
        .post("/api/v1/admin/backups")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(postRes.status).toBe(201);
      expect(postRes.body.data.status).toBe("VERIFIED");

      const oldRouteRes = await api()
        .get("/api/v1/admin/system/backups")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(oldRouteRes.status).toBe(404);
    });
  });

  describe("System Infrastructure & Compliance (/api/v1/admin/system)", () => {
    it("GET /api/v1/admin/system/accreditation returns compliance standards", async () => {
      const res = await api()
        .get("/api/v1/admin/system/accreditation")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(["FULLY_ACCREDITED", "IN_REVIEW"]).toContain(res.body.data.status);
      expect(Array.isArray(res.body.data.standards)).toBe(true);
      expect(res.body.data.standards.length).toBe(4);
    });

    it("GET & PATCH /api/v1/admin/system/settings updates policies", async () => {
      const origRes = await api()
        .get("/api/v1/admin/system/settings")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(origRes.status).toBe(200);
      const originalMandate = origRes.body.data.attendanceMandatePercent;

      const patchRes = await api()
        .patch("/api/v1/admin/system/settings")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ attendanceMandatePercent: 90 });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.attendanceMandatePercent).toBe(90);

      // Restore
      await api()
        .patch("/api/v1/admin/system/settings")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ attendanceMandatePercent: originalMandate });
    });
  });
});
