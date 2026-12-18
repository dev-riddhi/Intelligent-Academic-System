import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { checkDelegation } from "../../../middleware/delegation";
import { EmployeeModel } from "./employees.model";
import type { CreateFacultyInput, UpdateFacultyInput } from "./employees.validator";

export class AdminEmployeesController {
  static async createEmployee(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as CreateFacultyInput;
    if (data.roleIds !== undefined) await checkDelegation(c.get("user"), { roleIds: data.roleIds });
    const created = await EmployeeModel.createFaculty(data);
    return c.json({ success: true, data: created }, 201);
  }

  static async getEmployeeById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const employee = await EmployeeModel.getFacultyById(id);
    return c.json({ success: true, data: employee });
  }

  static async updateEmployee(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as UpdateFacultyInput;
    if (data.roleIds !== undefined) await checkDelegation(c.get("user"), { roleIds: data.roleIds });
    const updated = await EmployeeModel.updateFaculty(id, data);
    return c.json({ success: true, data: updated });
  }

  static async deleteEmployee(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await EmployeeModel.deleteFaculty(id);
    return c.json({
      success: true,
      message: "Employee user deleted successfully",
    });
  }
}
