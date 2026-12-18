import { downloadNote } from "../../../services/class-notes.service";
import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { NotesModel } from "./notes.model";
import type { Note } from "./notes.validator";

export class NotesController {
  static async download(c: Context<AppEnv>, id: string) {
    return downloadNote(await NotesModel.file(c.get("user").id, id));
  }
  static async list(c: Context<AppEnv>) {
    return c.json({ success: true, data: await NotesModel.list(c.get("user").id) });
  }
  static async save(c: Context<AppEnv>, note: Note, id?: string) {
    const data = await NotesModel.save(c.get("user").id, note, id);
    return c.json({ success: true, data }, id ? 200 : 201);
  }
  static async remove(c: Context<AppEnv>, id: string) {
    return c.json({ success: true, data: await NotesModel.remove(c.get("user").id, id) });
  }
}
