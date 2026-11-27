import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { departments, employees, students, users } from "./schema/index";
import { env } from "../config/env";

export async function seedDatabase() {
  console.log("🌱 Starting Comprehensive Database Seed...");

  try {
    // ----------------------------------------------------
    // 1. Ensure Standard Academic Departments Exist
    // ----------------------------------------------------
    const defaultDepts = [
      {
        name: "Academic Affairs & Administration",
        code: "ADMIN",
        description: "Office of the Dean, Provost, and Institutional Administration",
      },
      {
        name: "Computer Science & Engineering",
        code: "CSE",
        description: "Department of Algorithms, Artificial Intelligence, and Software Systems",
      },
      {
        name: "Information Technology & Infrastructure",
        code: "IT",
        description: "Department of Cloud Architecture, Systems Operations, and Cyber Infrastructure",
      },
      {
        name: "Office of the University Bursar",
        code: "FIN",
        description: "Financial Ledgers, Tuition Accounts, and Payroll Administration",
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
    // 2. Hash Default Passwords
    // ----------------------------------------------------
    const adminPasswordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
    const standardPasswordHash = await bcrypt.hash("SecurePassword123!", 12);

    // ----------------------------------------------------
    // 3. Seed / Upsert Administrator
    // ----------------------------------------------------
    const adminEmail = env.ADMIN_EMAIL.toLowerCase().trim();
    let adminUser = await db.query.users.findFirst({
      where: eq(users.email, adminEmail),
      with: { employee: true },
    });

    if (adminUser) {
      console.log(`ℹ️  Admin user '${adminEmail}' already exists. Updating...`);
      const [updated] = await db
        .update(users)
        .set({
          userName: env.ADMIN_USERNAME,
          passwordHash: adminPasswordHash,
          role: "ADMIN",
          firstName: env.ADMIN_FIRST_NAME,
          lastName: env.ADMIN_LAST_NAME,
          isActive: true,
          isVerified: true,
          updatedAt: new Date(),
        })
        .where(eq(users.id, adminUser.id))
        .returning();

      if (!adminUser.employee) {
        await db.insert(employees).values({
          userId: updated.id,
          employeeCode: "EMP-ADMIN-001",
          departmentId: deptMap.get("ADMIN")!,
          designation: "Dean of Academic Affairs & Chief Administrator",
          joiningDate: "2024-01-01",
          employmentType: "FULL_TIME",
          isFaculty: true,
        });
      }
    } else {
      console.log(`🚀 Creating new Admin account '${adminEmail}'...`);
      const [newAdmin] = await db
        .insert(users)
        .values({
          userName: env.ADMIN_USERNAME,
          email: adminEmail,
          passwordHash: adminPasswordHash,
          role: "ADMIN",
          firstName: env.ADMIN_FIRST_NAME,
          lastName: env.ADMIN_LAST_NAME,
          phoneNumber: "+1-555-0100",
          isActive: true,
          isVerified: true,
        })
        .returning();

      await db.insert(employees).values({
        userId: newAdmin.id,
        employeeCode: "EMP-ADMIN-001",
        departmentId: deptMap.get("ADMIN")!,
        designation: "Dean of Academic Affairs & Chief Administrator",
        joiningDate: "2024-01-01",
        employmentType: "FULL_TIME",
        isFaculty: true,
      });
    }

    // ----------------------------------------------------
    // 4. Seed Standard Employees (Faculty, IT, Accounts)
    // ----------------------------------------------------
    const presetEmployees = [
      {
        userName: "sarah_chen",
        email: "teacher@academia.edu",
        firstName: "Sarah",
        lastName: "Chen",
        role: "EMPLOYEE" as const,
        roleType: "TEACHER" as const,
        phoneNumber: "+1-555-014-9921",
        employeeCode: "FAC-2022-014",
        departmentCode: "CSE",
        designation: "Associate Professor of Computer Science",
        joiningDate: "2022-08-15",
        isFaculty: true,
      },
      {
        userName: "marcus_vance",
        email: "it@academia.edu",
        firstName: "Marcus",
        lastName: "Vance",
        role: "EMPLOYEE" as const,
        roleType: "IT" as const,
        phoneNumber: "+1-555-019-2831",
        employeeCode: "EMP-5042-TECH",
        departmentCode: "IT",
        designation: "Lead Systems Administrator",
        joiningDate: "2023-03-01",
        isFaculty: false,
      },
      {
        userName: "eleanor_sterling",
        email: "accounts@academia.edu",
        firstName: "Eleanor",
        lastName: "Sterling",
        role: "EMPLOYEE" as const,
        roleType: "ACCOUNTS" as const,
        phoneNumber: "+1-555-018-7712",
        employeeCode: "EMP-3011-BURS",
        departmentCode: "FIN",
        designation: "Bursar & Financial Controller",
        joiningDate: "2021-06-10",
        isFaculty: false,
      },
    ];

    for (const emp of presetEmployees) {
      const existing = await db.query.users.findFirst({
        where: eq(users.email, emp.email),
        with: { employee: true },
      });

      if (!existing) {
        console.log(`👤 Seeding employee account '${emp.email}'...`);
        const [newUser] = await db
          .insert(users)
          .values({
            userName: emp.userName,
            email: emp.email,
            passwordHash: standardPasswordHash,
            role: emp.role,
            roleType: emp.roleType,
            firstName: emp.firstName,
            lastName: emp.lastName,
            phoneNumber: emp.phoneNumber,
            isActive: true,
            isVerified: true,
          })
          .returning();

        await db.insert(employees).values({
          userId: newUser.id,
          employeeCode: emp.employeeCode,
          departmentId: deptMap.get(emp.departmentCode)!,
          designation: emp.designation,
          joiningDate: emp.joiningDate,
          employmentType: "FULL_TIME",
          isFaculty: emp.isFaculty,
        });
      }
    }

    // ----------------------------------------------------
    // 5. Seed Standard Students
    // ----------------------------------------------------
    const presetStudents = [
      {
        userName: "alice_johnson",
        email: "student@academia.edu",
        firstName: "Alice",
        lastName: "Johnson",
        phoneNumber: "+1-555-012-3456",
        studentCode: "CS-001",
        rollNumber: "STU-2024-001",
        dateOfBirth: "2005-04-12",
        gender: "FEMALE" as const,
        bloodGroup: "A+",
        guardianName: "Robert Johnson",
        guardianPhone: "+1-555-012-3400",
        address: "742 Evergreen Terrace, Springfield",
      },
      {
        userName: "david_kim",
        email: "david.kim@university.edu",
        firstName: "David",
        lastName: "Kim",
        phoneNumber: "+1-555-017-3829",
        studentCode: "CS-042",
        rollNumber: "STU-2026-042",
        dateOfBirth: "2006-09-22",
        gender: "MALE" as const,
        bloodGroup: "O+",
        guardianName: "Joon-ho Kim",
        guardianPhone: "+1-555-017-3800",
        address: "402 Campus View Drive, Apt 3B",
      },
    ];

    for (const stu of presetStudents) {
      const existing = await db.query.users.findFirst({
        where: eq(users.email, stu.email),
        with: { student: true },
      });

      if (!existing) {
        console.log(`🎓 Seeding student account '${stu.email}'...`);
        const [newUser] = await db
          .insert(users)
          .values({
            userName: stu.userName,
            email: stu.email,
            passwordHash: standardPasswordHash,
            role: "STUDENT",
            firstName: stu.firstName,
            lastName: stu.lastName,
            phoneNumber: stu.phoneNumber,
            isActive: true,
            isVerified: true,
          })
          .returning();

        await db.insert(students).values({
          userId: newUser.id,
          studentCode: stu.studentCode,
          rollNumber: stu.rollNumber,
          dateOfBirth: stu.dateOfBirth,
          gender: stu.gender,
          bloodGroup: stu.bloodGroup,
          guardianName: stu.guardianName,
          guardianPhone: stu.guardianPhone,
          address: stu.address,
        });
      }
    }

    console.log("✨ Comprehensive seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error while seeding database:", error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Auto-run if executed directly via CLI
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes("seed")) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
