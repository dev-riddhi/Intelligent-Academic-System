import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { permissions, roles, rolePermissions } from "./schema/index";

const SEED_PERMISSIONS = [
  { name: "users:read", description: "View users and directory", module: "Users" },
  { name: "users:write", description: "Create and edit users", module: "Users" },
  { name: "users:delete", description: "Delete users", module: "Users" },
  { name: "roles:read", description: "View roles and permissions", module: "Roles" },
  { name: "roles:write", description: "Create, edit, and assign roles", module: "Roles" },
  { name: "academics:read", description: "View departments, programs, batches, and courses", module: "Academics" },
  { name: "academics:write", description: "Manage departments, programs, batches, and courses", module: "Academics" },
  { name: "attendance:read", description: "View attendance records", module: "Teacher" },
  { name: "attendance:write", description: "Mark and update attendance", module: "Teacher" },
  { name: "grades:read", description: "View exam results and gradebooks", module: "Teacher" },
  { name: "grades:write", description: "Enter and publish grades", module: "Teacher" },
  { name: "finance:read", description: "View fee payments and ledgers", module: "Accounts" },
  { name: "finance:write", description: "Manage fees, payroll, and ledgers", module: "Accounts" },
  { name: "it:read", description: "View IT infrastructure and tickets", module: "IT" },
  { name: "it:write", description: "Manage IT systems, security, and tickets", module: "IT" },
];

const SEED_ROLES: Array<{
  name: string;
  description: string;
  isSystem: boolean;
  permissionNames: string[];
}> = [
  {
    name: "Teacher",
    description: "Faculty member with access to sections, attendance, and gradebook",
    isSystem: true,
    permissionNames: [
      "academics:read",
      "attendance:read",
      "attendance:write",
      "grades:read",
      "grades:write",
    ],
  },
  {
    name: "IT Administrator",
    description: "IT staff with access to infrastructure, security, and tickets",
    isSystem: true,
    permissionNames: ["it:read", "it:write"],
  },
  {
    name: "Accounts Officer",
    description: "Finance staff with access to tuition fees, payroll, and ledgers",
    isSystem: true,
    permissionNames: ["finance:read", "finance:write"],
  },
  {
    name: "Academic Coordinator",
    description: "Academic staff with read/write access to academic structure",
    isSystem: false,
    permissionNames: ["academics:read", "academics:write", "users:read"],
  },
];

export async function seedRolesAndPermissions() {
  console.log("Seeding permissions...");
  await db.insert(permissions).values(SEED_PERMISSIONS).onConflictDoNothing();

  const allPerms = await db.select().from(permissions);
  const permMap = new Map(allPerms.map((p) => [p.name, p.id]));

  console.log("Seeding roles and assigning permissions...");
  for (const roleDef of SEED_ROLES) {
    let existing = await db.query.roles.findFirst({
      where: eq(roles.name, roleDef.name),
    });

    if (!existing) {
      const [created] = await db
        .insert(roles)
        .values({
          name: roleDef.name,
          description: roleDef.description,
          isSystem: roleDef.isSystem,
        })
        .returning();
      existing = created;
    }

    const permIds = roleDef.permissionNames
      .map((name) => permMap.get(name))
      .filter((id): id is string => Boolean(id));

    if (permIds.length > 0) {
      await db
        .insert(rolePermissions)
        .values(
          permIds.map((permissionId) => ({
            roleId: existing!.id,
            permissionId,
          }))
        )
        .onConflictDoNothing();
    }
  }

  console.log("Roles and permissions seeded successfully.");
}

const isDirectRun = process.argv[1]?.endsWith("seed-roles.ts");
if (isDirectRun) {
  seedRolesAndPermissions()
    .catch((err) => {
      console.error("Failed to seed roles and permissions:", err);
      process.exit(1);
    })
    .finally(async () => {
      await client.end();
    });
}
