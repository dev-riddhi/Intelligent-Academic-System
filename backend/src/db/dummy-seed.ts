import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import {
  departments,
  employeeRoles,
  employees,
  programs,
  roles,
  studentGuardians,
  students,
} from "./schema/index";

interface DummyEmployeeProfile {
  employeeCode: string;
  departmentCode: string;
  designation: string;
  joiningDate: string;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "ADJUNCT";
  isFaculty: boolean;
}

interface DummyStudentProfile {
  studentCode: string;
  rollNumber: string;
  programCode?: string;
  batch?: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  bloodGroup?: string;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
}

interface DummyUserRecord {
  userName: string;
  email: string;
  password: string;
  role: "ADMIN" | "EMPLOYEE" | "STUDENT";
  roleType: "TEACHER" | "IT" | "ACCOUNTS" | "STAFF" | null;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  isActive: boolean;
  isVerified: boolean;
  employee?: DummyEmployeeProfile;
  student?: DummyStudentProfile;
}

function loadDummyUsers(): DummyUserRecord[] {
  const candidates = [
    path.resolve(import.meta.dirname, "dummy_user.json"),
    path.resolve(process.cwd(), "src/db/dummy_user.json"),
  ];

  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    throw new Error(`dummy_user.json not found in: ${candidates.join(", ")}`);
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as DummyUserRecord[];
}

export async function seedDummyUsers() {
  console.log("🌱 Starting Dummy User Seed from dummy_user.json...");

  try {
    // 1. Ensure standard top-level departments exist
    const defaultDepts = [
      {
        name: "Central Administration & Finance",
        code: "ADMIN",
        description: "Registrar, Exam Controller, Accounts, and IT Administration",
      },
      {
        name: "Computer Science & Engineering",
        code: "CSE",
        description:
          "Department of Algorithms, Artificial Intelligence, and Software Systems",
      },
      {
        name: "Information Technology & Infrastructure",
        code: "IT",
        description:
          "Department of Cloud Architecture, Systems Operations, and Cyber Infrastructure",
      },
      {
        name: "Office of the University Bursar",
        code: "FIN",
        description:
          "Financial Ledgers, Tuition Accounts, and Payroll Administration",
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

    // 2. Ensure at least one default program exists for dummy students
    let defaultProgram = await db.query.programs.findFirst();
    if (!defaultProgram) {
      const [createdProg] = await db
        .insert(programs)
        .values({
          name: "B.Sc. in Computer Science & Engineering",
          code: "BSC-CSE",
          departmentId: deptMap.get("CSE")!,
          durationYears: 4,
          totalFee: "480000.00",
          semesterFee: "60000.00",
        })
        .returning();
      defaultProgram = createdProg;
    }

    const allPrograms = await db.query.programs.findMany();
    const programMap = new Map(allPrograms.map((p) => [p.code, p.id]));

    const allRoles = await db.query.roles.findMany();
    const roleMap = new Map(allRoles.map((r) => [r.name, r.id]));

    // 3. Load dummy_user.json
    const dummyUsers = loadDummyUsers();
    console.log(`📦 Loaded ${dummyUsers.length} dummy user records.`);

    const passwordHashCache = new Map<string, string>();
    for (const item of dummyUsers) {
      if (!passwordHashCache.has(item.password)) {
        passwordHashCache.set(item.password, await bcrypt.hash(item.password, 12));
      }
    }

    let createdCount = 0;
    let skippedCount = 0;

    for (const item of dummyUsers) {
      const normalizedEmail = item.email.toLowerCase().trim();
      const fullName = `${item.firstName} ${item.lastName}`.trim();
      const passwordHash = passwordHashCache.get(item.password)!;

      if ((item.role === "ADMIN" || item.role === "EMPLOYEE") && item.employee) {
        const existingEmp = await db.query.employees.findFirst({
          where: eq(employees.email, normalizedEmail),
        });
        if (existingEmp) {
          skippedCount++;
          continue;
        }

        const deptId =
          deptMap.get(item.employee.departmentCode) ?? deptMap.get("ADMIN")!;

        await db.transaction(async (tx) => {
          const [createdEmp] = await tx
            .insert(employees)
            .values({
              email: normalizedEmail,
              passwordHash,
              name: fullName,
              phone: item.phoneNumber ?? null,
              employeeCode: item.employee!.employeeCode,
              departmentId: deptId,
              designation: item.employee!.designation,
              joiningDate: item.employee!.joiningDate,
              employmentType: item.employee!.employmentType,
              isFaculty: item.employee!.isFaculty,
              isActive: item.isActive,
            })
            .returning();

          const targetRoleName =
            item.role === "ADMIN"
              ? "Super Admin"
              : item.roleType === "ACCOUNTS"
                ? "Accounts Officer"
                : item.roleType === "TEACHER"
                  ? "Faculty"
                  : null;

          const mappedRoleId = targetRoleName ? roleMap.get(targetRoleName) : undefined;
          if (mappedRoleId) {
            await tx.insert(employeeRoles).values({
              employeeId: createdEmp.id,
              roleId: mappedRoleId,
              departmentId:
                item.role === "ADMIN" || item.roleType === "ACCOUNTS"
                  ? null
                  : deptId,
            });
          }
        });

        createdCount++;
        continue;
      }

      if (item.role === "STUDENT" && item.student) {
        const existingStu = await db.query.students.findFirst({
          where: eq(students.email, normalizedEmail),
        });
        if (existingStu) {
          skippedCount++;
          continue;
        }

        const programId =
          (item.student.programCode && programMap.get(item.student.programCode)) ||
          defaultProgram.id;

        await db.transaction(async (tx) => {
          const [newStudent] = await tx
            .insert(students)
            .values({
              email: normalizedEmail,
              passwordHash,
              name: fullName,
              phone: item.phoneNumber ?? null,
              studentCode: item.student!.studentCode,
              rollNumber: item.student!.rollNumber,
              programId,
              batch: item.student!.batch ?? "2026",
              dateOfBirth: item.student!.dateOfBirth,
              gender: item.student!.gender,
              address: item.student!.address ?? null,
              isActive: item.isActive,
            })
            .returning();

          if (item.student!.guardianName) {
            await tx.insert(studentGuardians).values({
              studentId: newStudent.id,
              fullName: item.student!.guardianName,
              relationship: "Parent/Guardian",
              phone: item.student!.guardianPhone,
              isPrimary: true,
              fatherName: item.student!.guardianName,
              fatherPhone: item.student!.guardianPhone,
            });
          }
        });

        createdCount++;
      }
    }

    console.log(
      `✨ Dummy seed completed! Created: ${createdCount}, Already existed: ${skippedCount} (Total processed: ${dummyUsers.length}).`
    );
  } catch (error) {
    console.error("❌ Error while seeding dummy users:", error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

if (
  import.meta.url.endsWith(process.argv[1]) ||
  process.argv[1]?.includes("dummy-seed")
) {
  seedDummyUsers()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
