import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import {
  departments,
  employees,
  students,
  studentGuardians,
  users,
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
    // 1. Ensure standard departments exist
    const defaultDepts = [
      {
        name: "Academic Affairs & Administration",
        code: "ADMIN",
        description:
          "Office of the Dean, Provost, and Institutional Administration",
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

    // 2. Load dummy_user.json
    const dummyUsers = loadDummyUsers();
    console.log(`📦 Loaded ${dummyUsers.length} dummy user records.`);

    // Cache password hashes per unique plain password for fast seeding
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
      const existing = await db.query.users.findFirst({
        where: eq(users.email, normalizedEmail),
        with: { employee: true, student: true },
      });

      const passwordHash = passwordHashCache.get(item.password)!;

      if (existing) {
        skippedCount++;
        // Ensure linked profile exists even if user row already existed
        if (
          (item.role === "ADMIN" || item.role === "EMPLOYEE") &&
          item.employee &&
          !existing.employee
        ) {
          const deptId =
            deptMap.get(item.employee.departmentCode) ?? deptMap.get("ADMIN")!;
          await db.insert(employees).values({
            userId: existing.id,
            employeeCode: item.employee.employeeCode,
            departmentId: deptId,
            designation: item.employee.designation,
            joiningDate: item.employee.joiningDate,
            employmentType: item.employee.employmentType,
            isFaculty: item.employee.isFaculty,
          });
        } else if (item.role === "STUDENT" && item.student && !existing.student) {
          const [createdStudent] = await db
            .insert(students)
            .values({
              userId: existing.id,
              studentCode: item.student.studentCode,
              rollNumber: item.student.rollNumber,
              dateOfBirth: item.student.dateOfBirth,
              gender: item.student.gender,
              bloodGroup: item.student.bloodGroup,
              guardianName: item.student.guardianName,
              guardianPhone: item.student.guardianPhone,
              address: item.student.address,
            })
            .returning();

          if (item.student.guardianName) {
            await db.insert(studentGuardians).values({
              studentId: createdStudent.id,
              fatherName: item.student.guardianName,
              fatherPhone: item.student.guardianPhone,
            });
          }
        }
        continue;
      }

      await db.transaction(async (tx) => {
        const [newUser] = await tx
          .insert(users)
          .values({
            userName: item.userName,
            email: normalizedEmail,
            passwordHash,
            role: item.role,
            roleType: item.roleType,
            firstName: item.firstName,
            lastName: item.lastName,
            phoneNumber: item.phoneNumber,
            isActive: item.isActive,
            isVerified: item.isVerified,
          })
          .returning();

        if (
          (item.role === "ADMIN" || item.role === "EMPLOYEE") &&
          item.employee
        ) {
          const deptId =
            deptMap.get(item.employee.departmentCode) ?? deptMap.get("ADMIN")!;
          await tx.insert(employees).values({
            userId: newUser.id,
            employeeCode: item.employee.employeeCode,
            departmentId: deptId,
            designation: item.employee.designation,
            joiningDate: item.employee.joiningDate,
            employmentType: item.employee.employmentType,
            isFaculty: item.employee.isFaculty,
          });
        } else if (item.role === "STUDENT" && item.student) {
          const [newStudent] = await tx
            .insert(students)
            .values({
              userId: newUser.id,
              studentCode: item.student.studentCode,
              rollNumber: item.student.rollNumber,
              dateOfBirth: item.student.dateOfBirth,
              gender: item.student.gender,
              bloodGroup: item.student.bloodGroup,
              guardianName: item.student.guardianName,
              guardianPhone: item.student.guardianPhone,
              address: item.student.address,
            })
            .returning();

          if (item.student.guardianName) {
            await tx.insert(studentGuardians).values({
              studentId: newStudent.id,
              fatherName: item.student.guardianName,
              fatherPhone: item.student.guardianPhone,
            });
          }
        }
      });

      createdCount++;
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
