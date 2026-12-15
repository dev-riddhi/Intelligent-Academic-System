import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import {
  departments,
  programs,
  employees,
  students,
  permissions,
  roles,
  rolePermissions,
  employeeRoles,
} from "./schema/index";
import { env } from "../config/env";

export async function cleanDatabase() {
  console.log("🧹 Removing all existing seed/database records...");
  const tables = await client<{ tablename: string }[]>`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename NOT LIKE '__drizzle%'
  `;
  const names = tables.map((t) => `"${t.tablename}"`).join(", ");
  if (names) {
    await client.unsafe(`TRUNCATE TABLE ${names} RESTART IDENTITY CASCADE`);
    console.log(`🗑️  Truncated ${tables.length} tables.`);
  }
}

export async function seedDatabase(options?: { clean?: boolean }) {
  console.log("🌱 Starting Dynamic RBAC & Academic Seed...");

  try {
    if (options?.clean) {
      await cleanDatabase();
    }

    // ----------------------------------------------------
    // 1. Seed Top-Level Departments
    // ----------------------------------------------------
    const defaultDepts = [
      {
        name: "Computer Science & Engineering",
        code: "CSE",
        description: "Department of Algorithms, AI, and Software Systems",
      },
      {
        name: "Electrical & Electronic Engineering",
        code: "EEE",
        description: "Department of Power Systems and Embedded Electronics",
      },
      {
        name: "Business Administration",
        code: "BBA",
        description: "Department of Management, Finance, and Marketing",
      },
      {
        name: "Central Administration & Finance",
        code: "ADMIN",
        description: "Registrar, Exam Controller, Accounts, and IT Administration",
      },
    ];

    const deptMap = new Map<string, string>();
    for (const d of defaultDepts) {
      let existing = await db.query.departments.findFirst({
        where: eq(departments.code, d.code),
      });
      if (!existing) {
        const [created] = await db.insert(departments).values(d).returning();
        existing = created;
        console.log(`📁 Created department '${existing.name}' (${existing.code})`);
      }
      deptMap.set(d.code, existing.id);
    }

    // ----------------------------------------------------
    // 2. Seed Programs Under Departments
    // ----------------------------------------------------
    const defaultPrograms = [
      {
        name: "B.Sc. in Computer Science & Engineering",
        code: "BSC-CSE",
        departmentId: deptMap.get("CSE")!,
        durationYears: 4,
        totalFee: "480000.00",
        semesterFee: "60000.00",
      },
      {
        name: "B.Sc. in Electrical & Electronic Engineering",
        code: "BSC-EEE",
        departmentId: deptMap.get("EEE")!,
        durationYears: 4,
        totalFee: "460000.00",
        semesterFee: "57500.00",
      },
      {
        name: "Bachelor of Business Administration",
        code: "BBA-GEN",
        departmentId: deptMap.get("BBA")!,
        durationYears: 4,
        totalFee: "400000.00",
        semesterFee: "50000.00",
      },
    ];

    const programMap = new Map<string, string>();
    for (const p of defaultPrograms) {
      let existing = await db.query.programs.findFirst({
        where: eq(programs.code, p.code),
      });
      if (!existing) {
        const [created] = await db.insert(programs).values(p).returning();
        existing = created;
        console.log(`📘 Created program '${existing.name}' (${existing.code})`);
      }
      programMap.set(p.code, existing.id);
    }

    // ----------------------------------------------------
    // 3. Seed System Permissions
    // ----------------------------------------------------
    const systemPermissions = [
      { key: "routine:create", module: "routine", description: "Create class routine drafts" },
      { key: "routine:approve", module: "routine", description: "Approve department class routines" },
      { key: "exam_routine:manage", module: "exam", description: "Create and publish exam schedules" },
      { key: "question:create", module: "exam", description: "Draft exam question papers" },
      { key: "question:moderate", module: "exam", description: "Moderate and review exam question papers" },
      { key: "result:publish", module: "exam", description: "Verify and publish final exam results" },
      { key: "employee:manage", module: "hr", description: "Create, update, and deactivate employees" },
      { key: "student:manage", module: "academics", description: "Manage student admissions and records" },
      { key: "attendance:mark", module: "attendance", description: "Mark student course attendance" },
      { key: "attendance:manage", module: "attendance", description: "Manage employee attendance" },
      { key: "fee:manage", module: "finance", description: "Manage fee invoices, waivers, and payments" },
      { key: "rbac:manage", module: "rbac", description: "Create roles and assign permissions" },
    ];

    const permMap = new Map<string, string>();
    for (const perm of systemPermissions) {
      let existing = await db.query.permissions.findFirst({
        where: eq(permissions.key, perm.key),
      });
      if (!existing) {
        const [created] = await db.insert(permissions).values(perm).returning();
        existing = created;
      }
      permMap.set(perm.key, existing.id);
    }
    console.log(`🔑 Seeded ${permMap.size} system permissions.`);

    // ----------------------------------------------------
    // 4. Seed Dynamic Roles & Role-Permission Mappings
    // ----------------------------------------------------
    const dynamicRoles: Array<{
      name: string;
      description: string;
      isSystem: boolean;
      permissionKeys: string[];
    }> = [
      {
        name: "Super Admin",
        description: "Full global system and RBAC administration",
        isSystem: true,
        permissionKeys: systemPermissions.map((p) => p.key),
      },
      {
        name: "Registrar",
        description: "Manages student admissions, enrollments, and academic records",
        isSystem: true,
        permissionKeys: ["student:manage", "attendance:manage"],
      },
      {
        name: "Exam Controller",
        description: "Oversees exam schedules, question approval, and result publication",
        isSystem: true,
        permissionKeys: ["exam_routine:manage", "question:moderate", "result:publish"],
      },
      {
        name: "Accounts Officer",
        description: "Manages tuition invoices, waivers, and fee payments",
        isSystem: true,
        permissionKeys: ["fee:manage"],
      },
      {
        name: "CSE Head",
        description: "Head of Department for CSE (department-scoped)",
        isSystem: false,
        permissionKeys: ["routine:approve", "question:moderate", "employee:manage", "student:manage"],
      },
      {
        name: "Faculty",
        description: "Course instructor for teaching, attendance, and question drafting",
        isSystem: false,
        permissionKeys: ["routine:create", "question:create", "attendance:mark"],
      },
    ];

    const roleMap = new Map<string, string>();
    for (const r of dynamicRoles) {
      let existing = await db.query.roles.findFirst({
        where: eq(roles.name, r.name),
      });
      if (!existing) {
        const [created] = await db
          .insert(roles)
          .values({
            name: r.name,
            description: r.description,
            isSystem: r.isSystem,
          })
          .returning();
        existing = created;
      }
      roleMap.set(r.name, existing.id);

      for (const pk of r.permissionKeys) {
        const pid = permMap.get(pk);
        if (pid) {
          await db
            .insert(rolePermissions)
            .values({ roleId: existing.id, permissionId: pid })
            .onConflictDoNothing();
        }
      }
    }
    console.log(`🛡️  Seeded ${roleMap.size} dynamic roles with permissions.`);

    // ----------------------------------------------------
    // 5. Seed Employees & Assign Scoped Roles
    // ----------------------------------------------------
    const adminPasswordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
    const standardPasswordHash = await bcrypt.hash("SecurePassword123!", 12);

    const sampleEmployees = [
      {
        email: env.ADMIN_EMAIL.toLowerCase().trim(),
        passwordHash: adminPasswordHash,
        name: `${env.ADMIN_FIRST_NAME} ${env.ADMIN_LAST_NAME}`,
        phone: "+1-555-0100",
        employeeCode: "EMP-ADMIN-001",
        departmentCode: null,
        designation: "System Administrator",
        isFaculty: false,
        roles: [{ roleName: "Super Admin", departmentCode: null }],
      },
      {
        email: "registrar@academia.edu",
        passwordHash: standardPasswordHash,
        name: "Farhan Siddiqui",
        phone: "+1-555-0101",
        employeeCode: "EMP-REG-001",
        departmentCode: "ADMIN",
        designation: "University Registrar",
        isFaculty: false,
        roles: [{ roleName: "Registrar", departmentCode: null }],
      },
      {
        email: "coe@academia.edu",
        passwordHash: standardPasswordHash,
        name: "Meera Nair",
        phone: "+1-555-0102",
        employeeCode: "EMP-COE-001",
        departmentCode: "ADMIN",
        designation: "Controller of Examinations",
        isFaculty: false,
        roles: [{ roleName: "Exam Controller", departmentCode: null }],
      },
      {
        email: "accounts@academia.edu",
        passwordHash: standardPasswordHash,
        name: "Eleanor Sterling",
        phone: "+1-555-0103",
        employeeCode: "EMP-ACC-001",
        departmentCode: "ADMIN",
        designation: "Accounts Officer",
        isFaculty: false,
        roles: [{ roleName: "Accounts Officer", departmentCode: null }],
      },
      {
        email: "hod.cse@academia.edu",
        passwordHash: standardPasswordHash,
        name: "Ananya Sen",
        phone: "+1-555-0104",
        employeeCode: "FAC-HOD-CSE",
        departmentCode: "CSE",
        designation: "Head of Department, CSE",
        isFaculty: true,
        roles: [
          { roleName: "CSE Head", departmentCode: "CSE" },
          { roleName: "Faculty", departmentCode: "CSE" },
        ],
      },
      {
        email: "teacher@academia.edu",
        passwordHash: standardPasswordHash,
        name: "Sarah Chen",
        phone: "+1-555-0105",
        employeeCode: "FAC-CSE-014",
        departmentCode: "CSE",
        designation: "Associate Professor",
        isFaculty: true,
        roles: [{ roleName: "Faculty", departmentCode: "CSE" }],
      },
    ];

    for (const emp of sampleEmployees) {
      let existing = await db.query.employees.findFirst({
        where: eq(employees.email, emp.email),
      });
      if (!existing) {
        const [created] = await db
          .insert(employees)
          .values({
            email: emp.email,
            passwordHash: emp.passwordHash,
            name: emp.name,
            phone: emp.phone,
            employeeCode: emp.employeeCode,
            departmentId: emp.departmentCode ? deptMap.get(emp.departmentCode)! : null,
            designation: emp.designation,
            joiningDate: "2024-01-01",
            isFaculty: emp.isFaculty,
          })
          .returning();
        existing = created;
        console.log(`👤 Seeded employee '${existing.email}'`);
      }

      for (const r of emp.roles) {
        const roleId = roleMap.get(r.roleName);
        if (!roleId) continue;
        await db
          .insert(employeeRoles)
          .values({
            employeeId: existing.id,
            roleId,
            departmentId: r.departmentCode ? deptMap.get(r.departmentCode)! : null,
          })
          .onConflictDoNothing();
      }
    }

    // ----------------------------------------------------
    // 6. Seed Students
    // ----------------------------------------------------
    const sampleStudents = [
      {
        email: "student@academia.edu",
        name: "Alice Johnson",
        phone: "+1-555-0201",
        studentCode: "CS-001",
        rollNumber: "STU-2024-001",
        programCode: "BSC-CSE",
        batch: "2024",
      },
      {
        email: "bob.eee@academia.edu",
        name: "Bob Rahman",
        phone: "+1-555-0202",
        studentCode: "EE-001",
        rollNumber: "STU-2024-002",
        programCode: "BSC-EEE",
        batch: "2024",
      },
    ];

    for (const stu of sampleStudents) {
      const existing = await db.query.students.findFirst({
        where: eq(students.email, stu.email),
      });
      if (!existing) {
        await db.insert(students).values({
          email: stu.email,
          passwordHash: standardPasswordHash,
          name: stu.name,
          phone: stu.phone,
          studentCode: stu.studentCode,
          rollNumber: stu.rollNumber,
          programId: programMap.get(stu.programCode)!,
          batch: stu.batch,
        });
        console.log(`🎓 Seeded student '${stu.email}'`);
      }
    }

    console.log("✅ Dynamic RBAC & Academic Seed Completed!");
  } catch (error) {
    console.error("❌ Database Seed Failed:", error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

const shouldClean = process.argv.includes("--clean");
seedDatabase({ clean: shouldClean });
