import "dotenv/config";
import { inArray } from "drizzle-orm";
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
      "sections:read",
      "timetable:read",
      "attendance:read",
      "attendance:write",
      "exams:read",
      "exams:write",
      "marks:read",
      "marks:write",
      "notes:read",
      "notes:write",
    ],
  },
  {
    name: "IT Administrator",
    description: "IT staff with access to infrastructure, security, and tickets",
    isSystem: true,
    permissionNames: ["infrastructure:read", "security:read", "tickets:read", "tickets:write"],
  },
  {
    name: "Accounts Officer",
    description: "Finance staff with access to tuition fees, payroll, and ledgers",
    isSystem: true,
    permissionNames: ["fees:read", "fees:write", "payroll:read", "ledgers:read"],
  },
  {
    name: "Academic Coordinator",
    description: "Academic staff with read/write access to academic structure",
    isSystem: false,
    permissionNames: ["academics:read", "academics:write", "users:read"],
  },
];

// Convert legacy assignments once. Keep customized roles and later revocations intact.
const replacements: Record<string, string[]> = {
  "it:read": ["infrastructure:read", "security:read", "tickets:read"],
  "it:write": ["infrastructure:read", "security:read", "tickets:write"],
  "finance:read": ["fees:read", "payroll:read", "ledgers:read"],
  "finance:write": ["fees:write", "payroll:read", "ledgers:read"],
  "grades:read": ["marks:read"],
  "grades:write": ["marks:write", "exams:read", "exams:write"],
};

export async function seedRolesAndPermissions() {
  await db.transaction(async (tx) => {
    const existing = await tx.select().from(permissions);
    const ids = new Map(existing.map(p => [p.name, p.id]));
    const combined = existing.filter(p => p.name === "marks:write" && p.description === "Manage exams and marks");
    if (combined.length) {
      await tx.update(permissions).set({ description: "Manage student marks" })
        .where(inArray(permissions.id, combined.map(p => p.id)));
    }
    const missing = SEED_PERMISSIONS.filter(p => !ids.has(p.name));
    if (missing.length) {
      const created = await tx.insert(permissions).values(missing).returning();
      for (const p of created) ids.set(p.name, p.id);
    }

    const current = await tx.query.roles.findMany({
      with: { rolePermissions: { with: { permission: true } } },
    });
    const assign = async (roleId: string, names: string[]) => {
      if (!names.length) return;
      await tx.insert(rolePermissions).values(names.map(name => {
        const permissionId = ids.get(name);
        if (!permissionId) throw new Error("Unknown permission " + name);
        return { roleId, permissionId };
      }));
    };

    for (const role of current) {
      const names = new Set(role.rolePermissions.map(link => link.permission.name));
      const legacyTeacher = role.isSystem && role.name === "Teacher" &&
        names.has("grades:read") && names.has("grades:write") &&
        names.has("attendance:read") && names.has("attendance:write") &&
        [...names].every(name => ["academics:read", "grades:read", "grades:write",
          "attendance:read", "attendance:write", "notes:read", "notes:write"].includes(name));
      const desired = new Set<string>();
      // Only migrate grants that previously included exam creation.
      if (combined.length && names.has("marks:write")) {
        desired.add("exams:read");
        desired.add("exams:write");
      }
      for (const name of names) {
        if (legacyTeacher && name === "academics:read") {
          desired.add("sections:read");
          desired.add("timetable:read");
        } else {
          for (const grant of replacements[name] ?? [name]) desired.add(grant);
        }
      }
      // Older databases can contain several permission IDs with the same name.
      const stale = role.rolePermissions.filter(link => !desired.delete(link.permission.name));
      if (stale.length) {
        await tx.delete(rolePermissions).where(inArray(rolePermissions.id, stale.map(link => link.id)));
      }
      await assign(role.id, [...desired]);
    }
    for (const { permissionNames, ...definition } of SEED_ROLES) {
      if (current.some(role => role.name === definition.name)) continue;
      const [role] = await tx.insert(roles).values(definition).returning();
      await assign(role.id, permissionNames);
    }
    await tx.delete(permissions).where(inArray(permissions.name, Object.keys(replacements)));
  });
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
