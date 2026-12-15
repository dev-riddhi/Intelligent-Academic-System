import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  departments,
  programs,
  academicYears,
  classes,
  courses,
  subjects,
  exams,
  students,
  employees,
  facultyAssignments,
  studentAttendance,
  examResults,
  feePayments,
} from "../src/db/schema/index";
import { api, loginAdmin, loginAs } from "./helpers/testClient";
import bcrypt from "bcryptjs";

describe("Employee Domain Endpoints (/api/v1/employee)", () => {
  const suffix = Date.now();
  let adminToken = "";
  let teacherToken = "";
  let teacherUserId = "";
  let itToken = "";
  let accountsToken = "";
  let studentToken = "";

  // Test fixtures for teacher & accounts write operations
  let deptId = "";
  let programId = "";
  let yearId = "";
  let classId = "";
  let courseId = "";
  let subjectId = "";
  let examId = "";
  let assignmentId = "";
  let testStudentUserId = "";
  let testStudentId = "";

  beforeAll(async () => {
    const admin = await loginAdmin();
    adminToken = admin.accessToken;

    const teacher = await loginAs(
      "teacher@academia.edu",
      "SecurePassword123!",
      "employee",
      "teacher"
    );
    teacherToken = teacher.accessToken;
    teacherUserId = teacher.user.id;

    const teacherEmp = await db.query.employees.findFirst({
      where: eq(employees.id, teacher.user.id),
    });

    const accounts = await loginAs(
      "accounts@academia.edu",
      "SecurePassword123!",
      "employee",
      "accounts"
    );
    accountsToken = accounts.accessToken;

    const student = await loginAs("student@academia.edu", "SecurePassword123!", "student");
    studentToken = student.accessToken;

    // Seed temporary academic fixtures in DB for attendance / gradebook / fee POST tests
    const [d] = await db
      .insert(departments)
      .values({
        name: `Emp Test Dept ${suffix}`,
        code: `ETD${suffix.toString().slice(-4)}`,
      })
      .returning();
    deptId = d.id;

    const itEmail = `it.vitest.${suffix}@academia.edu`;
    await api()
      .post("/api/v1/admin/users/employee")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        userName: `it_vitest_${suffix}`,
        email: itEmail,
        password: "SecurePassword123!",
        firstName: "IT",
        lastName: "Vitest",
        employeeCode: `IT-VIT-${suffix}`,
        departmentId: deptId,
        designation: "IT Systems Administrator",
        joiningDate: "2026-01-01",
        employmentType: "FULL_TIME",
        roleType: "IT",
        isFaculty: false,
      });
    const it = await loginAs(itEmail, "SecurePassword123!", "employee", "it");
    itToken = it.accessToken;

    const [p] = await db
      .insert(programs)
      .values({
        departmentId: deptId,
        name: `Emp Test Prog ${suffix}`,
        code: `ETP${suffix.toString().slice(-4)}`,
        durationYears: 4,
      })
      .returning();
    programId = p.id;

    const [y] = await db
      .insert(academicYears)
      .values({
        name: `AY-EMP-${suffix}`,
        startDate: "2026-08-01",
        endDate: "2027-05-31",
        isCurrent: false,
      })
      .returning();
    yearId = y.id;

    const [c] = await db
      .insert(classes)
      .values({
        programId,
        academicYearId: yearId,
        name: `Test Class ${suffix}`,
        semester: 1,
        section: "T",
      })
      .returning();
    classId = c.id;

    const [s] = await db
      .insert(subjects)
      .values({
        departmentId: deptId,
        name: `Test Subject ${suffix}`,
        code: `SUB${suffix.toString().slice(-4)}`,
        credits: 3,
        subjectType: "THEORY",
      })
      .returning();
    subjectId = s.id;

    const [ex] = await db
      .insert(exams)
      .values({
        subjectId,
        academicYearId: yearId,
        name: `Midterm ${suffix}`,
        examType: "MIDTERM",
        date: "2026-11-10",
        totalMarks: "100.00",
        passingMarks: "40.00",
      })
      .returning();
    examId = ex.id;

    const [crs] = await db
      .insert(courses)
      .values({
        departmentId: deptId,
        programId,
        name: `Test Course ${suffix}`,
        code: `CRS${suffix.toString().slice(-4)}`,
        credits: 3,
      })
      .returning();
    courseId = crs.id;

    const pwHash = await bcrypt.hash("TestPass123!", 10);
    const [st] = await db
      .insert(students)
      .values({
        email: `emp.test.stu.${suffix}@academia.edu`,
        passwordHash: pwHash,
        name: "Fixture Student",
        studentCode: `FS-${suffix}`,
        rollNumber: `FR-${suffix}`,
        programId,
        batch: "2026",
        dateOfBirth: "2005-05-05",
        gender: "OTHER",
      })
      .returning();
    testStudentId = st.id;

    if (teacherEmp) {
      const [fa] = await db
        .insert(facultyAssignments)
        .values({
          employeeId: teacherEmp.id,
          subjectId,
          classId,
          academicYearId: yearId,
          isPrimary: true,
        })
        .returning();
      assignmentId = fa.id;
    }
  });

  afterAll(async () => {
    if (assignmentId) await db.delete(facultyAssignments).where(eq(facultyAssignments.id, assignmentId)).catch(() => {});
    await db.delete(feePayments).where(eq(feePayments.studentId, testStudentId)).catch(() => {});
    await db.delete(examResults).where(eq(examResults.studentId, testStudentId)).catch(() => {});
    await db.delete(studentAttendance).where(eq(studentAttendance.studentId, testStudentId)).catch(() => {});
    if (testStudentId) await db.delete(students).where(eq(students.id, testStudentId)).catch(() => {});
    if (examId) await db.delete(exams).where(eq(exams.id, examId)).catch(() => {});
    if (courseId) await db.delete(courses).where(eq(courses.id, courseId)).catch(() => {});
    if (subjectId) await db.delete(subjects).where(eq(subjects.id, subjectId)).catch(() => {});
    if (classId) await db.delete(classes).where(eq(classes.id, classId)).catch(() => {});
    if (yearId) await db.delete(academicYears).where(eq(academicYears.id, yearId)).catch(() => {});
    if (programId) await db.delete(programs).where(eq(programs.id, programId)).catch(() => {});
    if (deptId) await db.delete(departments).where(eq(departments.id, deptId)).catch(() => {});
  });

  describe("Role & Specialization Guards", () => {
    it("blocks unauthenticated (401) and student (403) requests", async () => {
      const unauth = await api().get("/api/v1/employee/dashboard");
      expect(unauth.status).toBe(401);

      const stu = await api()
        .get("/api/v1/employee/dashboard")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(stu.status).toBe(403);
    });

    it("enforces employeeType isolation while allowing admin", async () => {
      // Teacher cannot access IT or Accounts
      const tIt = await api()
        .get("/api/v1/employee/it/infrastructure")
        .set("Authorization", `Bearer ${teacherToken}`);
      expect(tIt.status).toBe(403);

      const tAcc = await api()
        .get("/api/v1/employee/accounts/fees")
        .set("Authorization", `Bearer ${teacherToken}`);
      expect(tAcc.status).toBe(403);

      // IT cannot access Teacher
      const itTeach = await api()
        .get("/api/v1/employee/teacher/sections")
        .set("Authorization", `Bearer ${itToken}`);
      expect(itTeach.status).toBe(403);

      // Admin can access employee dashboard & specialized sub-routes
      const admDash = await api()
        .get("/api/v1/employee/dashboard")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(admDash.status).toBe(200);
    });
  });

  describe("Employee Dashboard (/api/v1/employee/dashboard)", () => {
    it("GET /api/v1/employee/dashboard returns profile and announcements", async () => {
      const res = await api()
        .get("/api/v1/employee/dashboard")
        .set("Authorization", `Bearer ${teacherToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.profile.email).toBe("teacher@academia.edu");
      expect(Array.isArray(res.body.data.announcements)).toBe(true);
    });
  });

  describe("Teacher Feature (/api/v1/employee/teacher)", () => {
    it("GET /sections returns assigned sections", async () => {
      const res = await api()
        .get("/api/v1/employee/teacher/sections")
        .set("Authorization", `Bearer ${teacherToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it("POST & GET /attendance records and queries attendance", async () => {
      const postRes = await api()
        .post("/api/v1/employee/teacher/attendance")
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({
          studentId: testStudentId,
          courseId,
          date: "2026-11-26",
          status: "PRESENT",
          remarks: "Vitest verified",
        });

      expect(postRes.status).toBe(201);
      expect(postRes.body.data.status).toBe("PRESENT");
      expect(postRes.body.data.markedByEmployeeId).toBe(teacherUserId);

      const getRes = await api()
        .get(`/api/v1/employee/teacher/attendance?courseId=${courseId}&date=2026-11-26`)
        .set("Authorization", `Bearer ${teacherToken}`);
      expect(getRes.status).toBe(200);
      expect(
        getRes.body.data.some((r: any) => r.studentId === testStudentId)
      ).toBe(true);
    });

    it("POST & GET /gradebook submits and retrieves exam grades", async () => {
      const postRes = await api()
        .post("/api/v1/employee/teacher/gradebook")
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({
          examId,
          studentId: testStudentId,
          marksObtained: 92.5,
          grade: "A",
          remarks: "Strong performance",
        });

      expect(postRes.status).toBe(201);
      expect(postRes.body.data.grade).toBe("A");
      expect(postRes.body.data.gradedBy).toBe(teacherUserId);

      const getRes = await api()
        .get(`/api/v1/employee/teacher/gradebook?examId=${examId}`)
        .set("Authorization", `Bearer ${teacherToken}`);
      expect(getRes.status).toBe(200);
      expect(
        getRes.body.data.some((r: any) => r.studentId === testStudentId)
      ).toBe(true);
    });
  });

  describe("IT Feature (/api/v1/employee/it)", () => {
    let createdTicketId = "";

    it("GET /infrastructure returns live telemetry and CONNECTED database", async () => {
      const res = await api()
        .get("/api/v1/employee/it/infrastructure")
        .set("Authorization", `Bearer ${itToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.database.status).toBe("CONNECTED");
      expect(typeof res.body.data.uptimeSeconds).toBe("number");
    });

    it("GET /security returns active sessions and logs", async () => {
      const res = await api()
        .get("/api/v1/employee/it/security")
        .set("Authorization", `Bearer ${itToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.firewallStatus).toBe("ACTIVE");
      expect(typeof res.body.data.activeSessionsCount).toBe("number");
      if (res.body.data.securityLogs.length > 0) {
        expect("ip" in res.body.data.securityLogs[0]).toBe(true);
        expect("userAgent" in res.body.data.securityLogs[0]).toBe(true);
      }
    });

    it("GET, POST, PATCH /tickets manages IT support tickets", async () => {
      const postRes = await api()
        .post("/api/v1/employee/it/tickets")
        .set("Authorization", `Bearer ${itToken}`)
        .send({
          title: "Lab Switch Firmware Upgrade",
          priority: "HIGH",
          category: "NETWORK",
        });
      expect(postRes.status).toBe(201);
      createdTicketId = postRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/employee/it/tickets")
        .set("Authorization", `Bearer ${itToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((t: any) => t.id === createdTicketId)).toBe(
        true
      );

      const patchRes = await api()
        .patch(`/api/v1/employee/it/tickets/${createdTicketId}`)
        .set("Authorization", `Bearer ${itToken}`)
        .send({ status: "RESOLVED" });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.status).toBe("RESOLVED");

      const notFound = await api()
        .patch("/api/v1/employee/it/tickets/TICK-DOES-NOT-EXIST")
        .set("Authorization", `Bearer ${itToken}`)
        .send({ status: "CLOSED" });
      expect(notFound.status).toBe(404);
    });
  });

  describe("Accounts Feature (/api/v1/employee/accounts)", () => {
    it("POST & GET /fees records and lists student fee payments", async () => {
      const postRes = await api()
        .post("/api/v1/employee/accounts/fees")
        .set("Authorization", `Bearer ${accountsToken}`)
        .send({
          studentId: testStudentId,
          transactionId: `TXN-VIT-${suffix}`,
          amount: 1250,
          paymentMethod: "BANK_TRANSFER",
          remarks: "Vitest Bursar Receipt",
        });
      expect(postRes.status).toBe(201);
      expect(postRes.body.data.transactionId).toBe(`TXN-VIT-${suffix}`);

      const getRes = await api()
        .get("/api/v1/employee/accounts/fees")
        .set("Authorization", `Bearer ${accountsToken}`);
      expect(getRes.status).toBe(200);
      expect(
        getRes.body.data.some((f: any) => f.transactionId === `TXN-VIT-${suffix}`)
      ).toBe(true);
    });

    it("GET /payroll returns disbursement ledgers", async () => {
      const res = await api()
        .get("/api/v1/employee/accounts/payroll")
        .set("Authorization", `Bearer ${accountsToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data[0].beneficiariesCount).toBeGreaterThan(0);
    });

    it("GET /ledgers returns general ledger accounts", async () => {
      const res = await api()
        .get("/api/v1/employee/accounts/ledgers")
        .set("Authorization", `Bearer ${accountsToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.some((l: any) => l.code === "GL-4001")).toBe(true);
    });
  });
});
