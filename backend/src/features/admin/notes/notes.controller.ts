import { downloadNote, storeNote, removeNoteFile } from "../../../services/class-notes.service";
import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminNotesModel } from "./notes.model";
import type { Attachment, Note } from "./notes.validator";

export class AdminNotesController {
  static async download(c: Context<AppEnv>, id: string) {
    return downloadNote(await AdminNotesModel.file(id));
  }
  static async list(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminNotesModel.list() });
  }
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminNotesModel.options() });
  }
  static async upload(c: Context<AppEnv>, { file, ...note }: Attachment) {
    const batch = await AdminNotesModel.target(note.classId, note.semesterId, note.courseId);
    const stored = await storeNote(file, batch, note.semesterId, note.courseId);
    try {
      const { fileKey, ...data } = await AdminNotesModel.save(c.get("user").id, { ...note, ...stored });
      return c.json({ success: true, data }, 201);
    } catch (error) {
      await removeNoteFile(stored.fileKey);
      throw error;
    }
  }
  static async classes(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminNotesModel.classes() });
  }
  static async save(c: Context<AppEnv>, note: Note, id?: string) {
    const { fileKey, ...data } = await AdminNotesModel.save(c.get("user").id, note, id);
    return c.json({ success: true, data }, id ? 200 : 201);
  }
  static async remove(c: Context<AppEnv>, id: string) {
    const deleted = await AdminNotesModel.remove(id);
    if (deleted.fileKey) await removeNoteFile(deleted.fileKey);
    return c.json({ success: true, data: { id } });
  }
}
