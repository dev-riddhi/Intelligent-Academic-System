import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { NotesModel } from "./notes.model";
import type { Note } from "./notes.validator";

export class NotesController {
  static async list(c: Context<AppEnv>) {
    return c.json({ success: true, data: await NotesModel.list() });
  }
  static async classes(c: Context<AppEnv>) {
    return c.json({ success: true, data: await NotesModel.classes() });
  }
  static async save(c: Context<AppEnv>, note: Note, id?: string) {
    const data = await NotesModel.save(c.get("user").id, note, id);
    return c.json({ success: true, data }, id ? 200 : 201);
  }
  static async remove(c: Context<AppEnv>, id: string) {
    return c.json({ success: true, data: await NotesModel.remove(id) });
  }
}
