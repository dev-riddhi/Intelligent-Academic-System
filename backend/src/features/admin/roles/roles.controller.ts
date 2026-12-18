import { checkDelegation } from "../../../middleware/delegation";
import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { RolesModel } from "./roles.model";
import {
  AssignUserRolesInput,
  CreateRoleInput,
  UpdateRoleInput,
  UpdateRoleSalaryInput,
} from "./roles.validator";

export class AdminRolesController {
  static async listRoles(c: Context<AppEnv>) {
    const data = await RolesModel.listRoles();
    return c.json({ success: true, data });
  }

  static async listPermissions(c: Context<AppEnv>) {
    const data = await RolesModel.listPermissions();
    return c.json({ success: true, data });
  }

  static async createRole(c: Context<AppEnv>) {
    const input = c.req.valid("json" as never) as CreateRoleInput;
    await checkDelegation(c.get("user"), input);
    const created = await RolesModel.createRole(input);
    return c.json({ success: true, data: created }, 201);
  }

  static async updateRole(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const input = c.req.valid("json" as never) as UpdateRoleInput;
    await checkDelegation(c.get("user"), input);
    const updated = await RolesModel.updateRole(id, input);
    if (!updated) {
      return c.json({ success: false, error: "Role not found" }, 404);
    }
    return c.json({ success: true, data: updated });
  }

  static async updateRoleSalary(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const { salary } = c.req.valid("json" as never) as UpdateRoleSalaryInput;
    const updated = await RolesModel.updateRoleSalary(id, salary);
    if (!updated) {
      return c.json({ success: false, error: "Role not found" }, 404);
    }
    return c.json({ success: true, data: updated });
  }

  static async deleteRole(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const result = await RolesModel.deleteRole(id);
    if (!result.deleted) {
      if (result.reason === "system_role") {
        return c.json(
          { success: false, error: "System roles cannot be deleted" },
          400
        );
      }
      return c.json({ success: false, error: "Role not found" }, 404);
    }
    return c.json({ success: true, message: "Role deleted" });
  }

  static async assignUserRoles(c: Context<AppEnv>) {
    const userId = c.req.param("userId")!;
    const { roleIds } = c.req.valid("json" as never) as AssignUserRolesInput;
    await checkDelegation(c.get("user"), { roleIds });
    const assigned = await RolesModel.assignRolesToUser(userId, roleIds);
    return c.json({
      success: true,
      data: assigned.map((ur) => ur.role),
    });
  }
}
