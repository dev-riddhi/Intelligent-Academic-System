import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import {
  users,
  employees,
  students,
  departments,
  roles,
  userRoles,
  employeeRoles,
} from "./schema/index";

const ROLE_USERS: Array<{
  userName: string;
  email: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  designation: string;
  isFaculty: boolean;
  roleName: string;
}> = [
  {
    userName: "teacher1",
    email: "teacher@academia.edu",
    firstName: "Alan",
    lastName: "Turing",
    employeeCode: "EMP-TCH-001",
    designation: "Associate Professor",
    isFaculty: true,
    roleName: "Teacher",
  },
  {
    userName: "itadmin1",
    email: "it@academia.edu",
    firstName: "Grace",
    lastName: "Hopper",
    employeeCode: "EMP-IT-001",
    designation: "Systems Administrator",
    isFaculty: false,
    roleName: "IT Administrator",
  },
  {
    userName: "accounts1",
    email: "accounts@academia.edu",
    firstName: "Ada",
    lastName: "Lovelace",
    employeeCode: "EMP-ACC-001",
    designation: "Finance Officer",
    isFaculty: false,
    roleName: "Accounts Officer",
  },
  {
    userName: "coordinator1",
    email: "coordinator@academia.edu",
    firstName: "Tim",
    lastName: "Berners-Lee",
    employeeCode: "EMP-CRD-001",
    designation: "Academic Coordinator",
    isFaculty: false,
    roleName: "Academic Coordinator",
  },
];

export async function seedUsers() {
  console.log("Seeding role-based employee and student users...");

  const [defaultDept] = await db.select().from(departments).limit(1);
  if (!defaultDept) {
    throw new Error("No departments found. Run seedDepartments() first.");
  }

  const allRoles = await db.select().from(roles);
  const roleMap = new Map(allRoles.map((r) => [r.name, r.id]));
  const empPasswordHash = await bcrypt.hash("SecurePassword123!", 10);

  for (const u of ROLE_USERS) {
    let existingUser = await db.query.users.findFirst({
      where: eq(users.email, u.email),
    });

    if (!existingUser) {
      const [created] = await db
        .insert(users)
        .values({
          userName: u.userName,
          email: u.email,
          passwordHash: empPasswordHash,
          userType: "EMPLOYEE",
          isActive: true,
          isVerified: true,
          firstName: u.firstName,
          lastName: u.lastName,
        })
        .returning();
      existingUser = created;

      await db.insert(employees).values({
        userId: created.id,
        employeeCode: u.employeeCode,
        departmentId: defaultDept.id,
        designation: u.designation,
        joiningDate: new Date().toISOString().split("T")[0],
        employmentType: "FULL_TIME",
        isFaculty: u.isFaculty,
      });

      console.log(`Created ${u.email} for role "${u.roleName}"`);
    } else {
      await db
        .update(users)
        .set({ passwordHash: empPasswordHash, userType: "EMPLOYEE", isActive: true })
        .where(eq(users.id, existingUser.id));
    }

    const roleId = roleMap.get(u.roleName);
    if (roleId && existingUser) {
      await db
        .insert(userRoles)
        .values({ userId: existingUser.id, roleId })
        .onConflictDoNothing();

      const emp = await db.query.employees.findFirst({
        where: eq(employees.userId, existingUser.id),
      });
      if (emp) {
        await db
          .insert(employeeRoles)
          .values({ employeeId: emp.id, roleId })
          .onConflictDoNothing();
      }
    }
  }

  // Seed default student user
  let studentUser = await db.query.users.findFirst({
    where: eq(users.email, "student@academia.edu"),
  });

  if (!studentUser) {
    const [createdStu] = await db
      .insert(users)
      .values({
        userName: "student1",
        email: "student@academia.edu",
        passwordHash: empPasswordHash,
        userType: "STUDENT",
        isActive: true,
        isVerified: true,
        firstName: "John",
        lastName: "Doe",
      })
      .returning();
    studentUser = createdStu;

    await db.insert(students).values({
      userId: createdStu.id,
      studentCode: "STU-2026-001",
      rollNumber: "CS-2026-001",
      dateOfBirth: "2004-05-15",
      gender: "MALE",
    });
    console.log("Created student@academia.edu");
  } else {
    await db
      .update(users)
      .set({ passwordHash: empPasswordHash, userType: "STUDENT", isActive: true })
      .where(eq(users.id, studentUser.id));
  }

  console.log("Users seeded successfully.");
}

const isDirectRun = process.argv[1]?.endsWith("seed-users.ts");
if (isDirectRun) {
  seedUsers()
    .catch((err) => {
      console.error("Failed to seed users:", err);
      process.exit(1);
    })
    .finally(async () => {
      await client.end();
    });
}
