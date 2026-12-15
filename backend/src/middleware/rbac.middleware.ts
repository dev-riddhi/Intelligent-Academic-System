import { Context, Next } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../db/index";
import { programs, students } from "../db/schema/index";
import {
  AppEnv,
  AuthUserPayload,
  GLOBAL_RBAC_ROLES,
  RbacRole,
  RoleAssignmentEntry,
} from "./auth.middleware";

export type RbacScopeType = "global" | "faculty" | "department" | "program";

export interface ScopeTarget {
  facultyId?: string | null;
  departmentId?: string | null;
  programId?: string | null;
}

export interface RequireRoleOptions {
  scope?: RbacScopeType;
  resolveScope?: (c: Context<AppEnv>) => Promise<ScopeTarget> | ScopeTarget;
}

export function getEffectiveRoleAssignments(
  user: AuthUserPayload
): RoleAssignmentEntry[] {
  const assignments: RoleAssignmentEntry[] = [
    ...(user.roleAssignments ?? []),
  ];
  const hasRole = (r: RbacRole) => assignments.some((a) => a.role === r);

  if (user.role === "admin" && !hasRole("SUPER_ADMIN")) {
    assignments.push({
      role: "SUPER_ADMIN",
      facultyId: null,
      departmentId: null,
      programId: null,
    });
  }

  if (user.role === "employee") {
    const map: Partial<Record<string, RbacRole>> = {
      registrar: "REGISTRAR",
      coe: "EXAM_CONTROLLER",
      accounts: "ACCOUNTS",
      dean: "DEAN",
      hod: "HOD",
      program_coordinator: "COORDINATOR",
      teacher: "FACULTY",
      ta_lab_instructor: "FACULTY",
      vc: "SUPER_ADMIN",
      pro_vc: "SUPER_ADMIN",
    };
    const mapped = user.employeeType ? map[user.employeeType] : undefined;
    if (mapped && !hasRole(mapped)) {
      const isGlobal = (GLOBAL_RBAC_ROLES as readonly string[]).includes(
        mapped
      );
      assignments.push({
        role: mapped,
        facultyId: null,
        departmentId: isGlobal ? null : (user.departmentId ?? null),
        programId: null,
      });
    }
  }

  if (user.role === "student" && !hasRole("STUDENT")) {
    assignments.push({
      role: "STUDENT",
      facultyId: null,
      departmentId: null,
      programId: null,
    });
  }

  return assignments;
}

async function extractDefaultScope(c: Context<AppEnv>): Promise<ScopeTarget> {
  const departmentId =
    c.req.param("departmentId") || c.req.query("departmentId") || undefined;
  const programId =
    c.req.param("programId") || c.req.query("programId") || undefined;

  if (departmentId || programId) {
    return { departmentId, programId };
  }

  const method = c.req.method.toUpperCase();
  if (method === "POST" || method === "PATCH" || method === "PUT") {
    const contentType = c.req.header("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        const body = (await c.req.json()) as Record<string, unknown>;
        return {
          departmentId:
            typeof body.departmentId === "string"
              ? body.departmentId
              : undefined,
          programId:
            typeof body.programId === "string" ? body.programId : undefined,
        };
      } catch {
        // Ignore unparseable body
      }
    }
  }

  return {};
}

async function resolveHierarchyTarget(
  target: ScopeTarget,
  scope: RbacScopeType
): Promise<ScopeTarget> {
  const resolved: ScopeTarget = { ...target };

  if (scope === "department" && !resolved.departmentId && resolved.programId) {
    const prog = await db.query.programs.findFirst({
      where: eq(programs.id, resolved.programId),
    });
    if (prog) resolved.departmentId = prog.departmentId;
  }

  return resolved;
}

/**
 * Reusable RBAC authorization guard supporting global, department, and program scopes.
 */
export const requireRole = (
  allowedRoles: RbacRole[],
  options: RequireRoleOptions = {}
) => {
  return async (c: Context<AppEnv>, next: Next) => {
    const user = c.get("user");
    if (!user) {
      return c.json(
        { success: false, error: "Unauthorized: Session missing" },
        401
      );
    }

    const effective = getEffectiveRoleAssignments(user);
    const matching = effective.filter((a) => allowedRoles.includes(a.role));

    if (matching.length === 0) {
      return c.json(
        {
          success: false,
          error: `Forbidden: Requires one of [${allowedRoles.join(", ")}]`,
        },
        403
      );
    }

    const hasGlobalMatch = matching.some((a) =>
      (GLOBAL_RBAC_ROLES as readonly string[]).includes(a.role)
    );
    if (hasGlobalMatch || !options.scope || options.scope === "global") {
      return await next();
    }

    const rawTarget = options.resolveScope
      ? await options.resolveScope(c)
      : await extractDefaultScope(c);
    const target = await resolveHierarchyTarget(rawTarget, options.scope);

    if (options.scope === "department") {
      if (!target.departmentId) {
        return await next();
      }
      const ok = matching.some(
        (a) => a.departmentId && a.departmentId === target.departmentId
      );
      if (!ok) {
        return c.json(
          {
            success: false,
            error: "Forbidden: Department scope mismatch",
          },
          403
        );
      }
      return await next();
    }

    if (options.scope === "program") {
      if (!target.programId) {
        return await next();
      }
      let ok = matching.some(
        (a) =>
          (a.programId && a.programId === target.programId) ||
          (a.departmentId &&
            target.departmentId &&
            a.departmentId === target.departmentId)
      );

      if (!ok && matching.some((a) => a.role === "STUDENT")) {
        const student = await db.query.students.findFirst({
          where: eq(students.id, user.id),
          with: { enrollments: true },
        });
        ok = Boolean(
          student?.programId === target.programId ||
            student?.enrollments?.some((e) => e.programId === target.programId)
        );
      }

      if (!ok) {
        return c.json(
          {
            success: false,
            error: "Forbidden: Program scope mismatch",
          },
          403
        );
      }
      return await next();
    }

    await next();
  };
};
