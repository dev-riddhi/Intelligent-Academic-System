import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { BuildingsModel } from "./buildings.model";

export class AdminBuildingsController {
  static async listBuildings(c: Context<AppEnv>) { return c.json({ success: true, data: await BuildingsModel.listBuildings() }); }
  static async createBuilding(c: Context<AppEnv>) { const data = c.req.valid("json" as never); return c.json({ success: true, data: await BuildingsModel.createBuilding(data) }, 201); }
  static async updateBuilding(c: Context<AppEnv>) { const data = c.req.valid("json" as never); const row = await BuildingsModel.updateBuilding(c.req.param("id")!, data); return row ? c.json({ success: true, data: row }) : c.json({ success: false, error: "Building not found" }, 404); }
  static async deleteBuilding(c: Context<AppEnv>) { const row = await BuildingsModel.deleteBuilding(c.req.param("id")!); return row ? c.json({ success: true, message: "Building deleted" }) : c.json({ success: false, error: "Building not found" }, 404); }
}
