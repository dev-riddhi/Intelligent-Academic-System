import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { permissions, roles, rolePermissions } from "./schema/index";

import { SEED_PERMISSIONS } from "./permissions";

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
      "notes:read",
      "notes:write",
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
