import { eq } from "drizzle-orm";
import { db } from "../../db/index";
import { userRoles } from "../../db/schema/index";

export type EmployeeFeature = "teacher" | "it" | "accounts";

const FEATURE_PERMISSIONS: Record<EmployeeFeature, string[]> = {
  teacher: ["attendance:read", "attendance:write", "grades:read", "grades:write"],
  it: ["it:read", "it:write"],
  accounts: ["finance:read", "finance:write"],
};

export async function getEmployeeAccess(user: {
  userId?: string;
  id?: string;
  role?: string;
  roleType?: string | null;
}) {
  const roleUpper = (user.role || "").toUpperCase();
  if (roleUpper === "ADMIN") {
    return {
      permissions: Object.values(FEATURE_PERMISSIONS).flat(),
      accessibleFeatures: ["teacher", "it", "accounts"] as EmployeeFeature[],
    };
  }

  const uid = user.userId || user.id;
  const permissionSet = new Set<string>();

  if (uid) {
    const assigned = await db.query.userRoles.findMany({
      where: eq(userRoles.userId, uid),
      with: {
        role: {
          with: {
            rolePermissions: {
              with: {
                permission: true,
              },
            },
          },
        },
      },
    });

    for (const ur of assigned) {
      for (const rp of ur.role?.rolePermissions || []) {
        if (rp.permission?.name) {
          permissionSet.add(rp.permission.name);
        }
      }
    }
  }

  const accessibleFeatures: EmployeeFeature[] = [];
  const roleTypeUpper = (user.roleType || "").toUpperCase();

  for (const feature of ["teacher", "it", "accounts"] as EmployeeFeature[]) {
    const required = FEATURE_PERMISSIONS[feature];
    const hasPerm = required.some((p) => permissionSet.has(p));
    const hasRoleTypeFallback =
      permissionSet.size === 0 &&
      ((feature === "teacher" && roleTypeUpper === "TEACHER") ||
        (feature === "it" && roleTypeUpper === "IT") ||
        (feature === "accounts" && roleTypeUpper === "ACCOUNTS"));

    if (hasPerm || hasRoleTypeFallback) {
      accessibleFeatures.push(feature);
    }
  }

  return {
    permissions: Array.from(permissionSet),
    accessibleFeatures,
  };
}
