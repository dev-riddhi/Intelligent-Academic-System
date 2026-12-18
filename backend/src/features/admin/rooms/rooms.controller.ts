import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { RoomsModel } from "./rooms.model";

export class AdminRoomsController {
  static async listRooms(c: Context<AppEnv>) { return c.json({ success: true, data: await RoomsModel.listRooms(c.req.query("buildingId")) }); }
  static async createRoom(c: Context<AppEnv>) { const data = c.req.valid("json" as never); return c.json({ success: true, data: await RoomsModel.createRoom(data) }, 201); }
  static async updateRoom(c: Context<AppEnv>) { const data = c.req.valid("json" as never); const row = await RoomsModel.updateRoom(c.req.param("id")!, data); return row ? c.json({ success: true, data: row }) : c.json({ success: false, error: "Room not found" }, 404); }
  static async deleteRoom(c: Context<AppEnv>) { const row = await RoomsModel.deleteRoom(c.req.param("id")!); return row ? c.json({ success: true, message: "Room deleted" }) : c.json({ success: false, error: "Room not found" }, 404); }
}
