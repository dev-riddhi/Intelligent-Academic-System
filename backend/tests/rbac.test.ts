import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  academicYears,
  classes,
  departments,
  employeeRoles,
  employees,
  programs,
  roles,
  subjects,
  timetables,
} from "../src/db/schema/index";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

describe("Scoped RBAC & Hierarchy Endpoints (/api/v1)", () => {
  const suffix = Date.now();
  const pass = "RbacTest123!";

  let adminToken = "";
  let registrarToken = "";
  let hodAToken = "";

  let deptAId = "";
  let deptBId = "";
  let progAId = "";
  let progBId = "";
  let yearId = "";
  let classAId = "";
  let classBId = "";
  let subAId = "";
  let subBId = "";
  let routineAId = "";
  let routineBId = "";
  let hodAssignmentId = "";

  const createdEmpIds: string[] = [];

  beforeAll(async () => {
    const admin = await loginAdmin();
    adminToken = admin.accessToken;

    // 1. Create two Departments
    const dARes = await api()
      .post("/api/v1/departments")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: `RBAC Dept A ${suffix}`,
        code: `RDA${String(suffix).slice(-4)}`,
      });
    expect(dARes.status).toBe(201);
    deptAId = dARes.body.data.id;

    const dBRes = await api()
      .post("/api/v1/departments")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: `RBAC Dept B ${suffix}`,
        code: `RDB${String(suffix).slice(-4)}`,
      });
    expect(dBRes.status).toBe(201);
    deptBId = dBRes.body.data.id;

    // 2. Create Programs
    const pARes = await api()
      .post("/api/v1/programs")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        departmentId: deptAId,
        name: `RBAC Prog A ${suffix}`,
        code: `RPA${String(suffix).slice(-4)}`,
        durationYears: 4,
      });
    progAId = pARes.body.data.id;

    const pBRes = await api()
      .post("/api/v1/programs")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        departmentId: deptBId,
        name: `RBAC Prog B ${suffix}`,
        code: `RPB${String(suffix).slice(-4)}`,
        durationYears: 4,
      });
    progBId = pBRes.body.data.id;

    // 3. Create Registrar and HoD A
    const createEmp = async (
      roleType: "REGISTRAR" | "HOD",
      deptId: string,
      tag: string
    ) => {
      const email = `rbac.${tag}.${suffix}@academia.edu`;
      const res = await api()
        .post("/api/v1/admin/users/employee")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          userName: `rbac_${tag}_${suffix}`,
          email,
          password: pass,
          firstName: tag.toUpperCase(),
          lastName: "Rbac",
          employeeCode: `RB-${tag}-${suffix}`,
          departmentId: deptId,
          designation: roleType,
          joiningDate: "2026-01-01",
          employmentType: "FULL_TIME",
          roleType,
          isFaculty: roleType === "HOD",
        });
      createdEmpIds.push(res.body.data.id);
      return {
        empId: res.body.data.id as string,
        email,
      };
    };

    const reg = await createEmp("REGISTRAR", deptAId, "reg");
    const hodA = await createEmp("HOD", deptAId, "hoda");

    const regRole = await db.query.roles.findFirst({
      where: eq(roles.name, "Registrar"),
    });
    const hodRole = await db.query.roles.findFirst({
      where: eq(roles.name, "CSE Head"),
    });

    if (regRole) {
      await api()
        .post("/api/v1/role-assignments")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ employeeId: reg.empId, roleId: regRole.id });
    }

    if (hodRole) {
      const existingHodRole = await db.query.employeeRoles.findFirst({
        where: eq(employeeRoles.employeeId, hodA.empId),
      });
      if (existingHodRole) {
        hodAssignmentId = existingHodRole.id;
      } else {
        const raHod = await api()
          .post("/api/v1/role-assignments")
          .set("Authorization", `Bearer ${adminToken}`)
          .send({
            employeeId: hodA.empId,
            roleId: hodRole.id,
            departmentId: deptAId,
          });
        expect(raHod.status).toBe(201);
        hodAssignmentId = raHod.body.data.id;
      }
    }

    registrarToken = (
      await loginAs(reg.email, pass, "employee", "registrar")
    ).accessToken;
    hodAToken = (await loginAs(hodA.email, pass, "employee", "hod"))
      .accessToken;

    // 4. Seed academic year, classes, subjects, and pending routines in Dept A & Dept B
    const [yr] = await db
      .insert(academicYears)
      .values({
        name: `AY-RBAC-${suffix}`,
        startDate: "2026-08-01",
        endDate: "2027-05-30",
        isCurrent: false,
      })
      .returning();
    yearId = yr.id;

    const [cA] = await db
      .insert(classes)
      .values({
        programId: progAId,
        academicYearId: yearId,
        name: `CA-${suffix}`,
        semester: 1,
        section: "A",
      })
      .returning();
    classAId = cA.id;

    const [cB] = await db
      .insert(classes)
      .values({
        programId: progBId,
        academicYearId: yearId,
        name: `CB-${suffix}`,
        semester: 1,
        section: "B",
      })
      .returning();
    classBId = cB.id;

    const [sA] = await db
      .insert(subjects)
      .values({
        departmentId: deptAId,
        name: "Algorithms",
        code: `ALGA${String(suffix).slice(-5)}`,
        credits: 3,
      })
      .returning();
    subAId = sA.id;

    const [sB] = await db
      .insert(subjects)
      .values({
        departmentId: deptBId,
        name: "Thermodynamics",
        code: `THMB${String(suffix).slice(-5)}`,
        credits: 3,
      })
      .returning();
    subBId = sB.id;

    const [rA] = await db
      .insert(timetables)
      .values({
        classId: classAId,
        subjectId: subAId,
        facultyId: hodA.empId,
        academicYearId: yearId,
        dayOfWeek: "THURSDAY",
        startTime: "09:00:00",
        endTime: "10:00:00",
        status: "PENDING_HOD_APPROVAL",
      })
      .returning();
    routineAId = rA.id;

    const [rB] = await db
      .insert(timetables)
      .values({
        classId: classBId,
        subjectId: subBId,
        facultyId: hodA.empId,
        academicYearId: yearId,
        dayOfWeek: "THURSDAY",
        startTime: "11:00:00",
        endTime: "12:00:00",
        status: "PENDING_HOD_APPROVAL",
      })
      .returning();
    routineBId = rB.id;
  });

  afterAll(async () => {
    if (routineAId || routineBId) {
      await db
        .delete(timetables)
        .where(
          inArray(timetables.id, [routineAId, routineBId].filter(Boolean))
        )
        .catch(() => {});
    }
    if (classAId || classBId) {
      await db
        .delete(classes)
        .where(inArray(classes.id, [classAId, classBId].filter(Boolean)))
        .catch(() => {});
    }
    if (subAId || subBId) {
      await db
        .delete(subjects)
        .where(inArray(subjects.id, [subAId, subBId].filter(Boolean)))
        .catch(() => {});
    }
    if (progAId || progBId) {
      await db
        .delete(programs)
        .where(inArray(programs.id, [progAId, progBId].filter(Boolean)))
        .catch(() => {});
    }
    if (yearId) {
      await db
        .delete(academicYears)
        .where(inArray(academicYears.id, [yearId]))
        .catch(() => {});
    }
    if (deptAId || deptBId) {
      await db
        .delete(departments)
        .where(inArray(departments.id, [deptAId, deptBId].filter(Boolean)))
        .catch(() => {});
    }
    if (createdEmpIds.length > 0) {
      await db
        .delete(employeeRoles)
        .where(inArray(employeeRoles.employeeId, createdEmpIds))
        .catch(() => {});
      await db
        .delete(employees)
        .where(inArray(employees.id, createdEmpIds))
        .catch(() => {});
    }
  });

  it("GET /api/v1/me/permissions returns scoped roles & assignments", async () => {
    const res = await api()
      .get("/api/v1/me/permissions")
      .set("Authorization", `Bearer ${hodAToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.roles).toContain("HOD");
    expect(res.body.data.roleAssignments[0]).toMatchObject({
      role: "HOD",
      departmentId: deptAId,
    });
  });

  it("REGISTRAR has global CRUD access while HOD is blocked (403) from creating departments", async () => {
    const hodCreate = await api()
      .post("/api/v1/departments")
      .set("Authorization", `Bearer ${hodAToken}`)
      .send({
        name: `Blocked ${suffix}`,
        code: `BLK${String(suffix).slice(-4)}`,
      });
    expect(hodCreate.status).toBe(403);

    const regPatch = await api()
      .patch(`/api/v1/programs/${progAId}`)
      .set("Authorization", `Bearer ${registrarToken}`)
      .send({ durationYears: 5 });
    expect(regPatch.status).toBe(200);
    expect(regPatch.body.data.durationYears).toBe(5);
  });

  it("Enforces department scope: HOD of Dept A gets 403 Forbidden on Dept B", async () => {
    const getOwnDept = await api()
      .get(`/api/v1/departments/${deptAId}`)
      .set("Authorization", `Bearer ${hodAToken}`);
    expect(getOwnDept.status).toBe(200);

    const getOtherDept = await api()
      .get(`/api/v1/departments/${deptBId}`)
      .set("Authorization", `Bearer ${hodAToken}`);
    expect(getOtherDept.status).toBe(403);

    const listDepts = await api()
      .get("/api/v1/departments")
      .set("Authorization", `Bearer ${hodAToken}`);
    expect(listDepts.status).toBe(200);
    expect(listDepts.body.data.some((d: any) => d.id === deptAId)).toBe(true);
    expect(listDepts.body.data.some((d: any) => d.id === deptBId)).toBe(false);

    // Cross-department routine approval must return 403
    const approveOtherRoutine = await api()
      .post(`/api/v1/employee/hod/routines/${routineBId}/approve`)
      .set("Authorization", `Bearer ${hodAToken}`);
    expect(approveOtherRoutine.status).toBe(403);

    // Own department routine approval succeeds
    const approveOwnRoutine = await api()
      .post(`/api/v1/employee/hod/routines/${routineAId}/approve`)
      .set("Authorization", `Bearer ${hodAToken}`);
    expect(approveOwnRoutine.status).toBe(200);
    expect(approveOwnRoutine.body.data.status).toBe("APPROVED");
  });

  it("Allows revoking employee role assignments", async () => {
    if (!hodAssignmentId) return;
    const revokeRes = await api()
      .delete(`/api/v1/role-assignments/${hodAssignmentId}`)
      .set("Authorization", `Bearer ${registrarToken}`);
    expect(revokeRes.status).toBe(200);
  });
});
