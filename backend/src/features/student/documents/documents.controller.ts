import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { StudentModel } from "../../../models/index";
import { StudentDocumentModel } from "./student-document.model";

export class StudentDocumentsController {
  static async getDocuments(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    const docs = student
      ? await StudentDocumentModel.findByStudentId(student.id)
      : [];

    return c.json({
      success: true,
      data: docs,
    });
  }

  static async uploadDocument(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    if (!student) {
      throw new AppError(404, "Student profile not found for current user");
    }

    const data = c.req.valid("json" as never) as {
      documentName: string;
      documentType: string;
      filePath: string;
    };

    const created = await StudentDocumentModel.create({
      studentId: student.id,
      documentName: data.documentName,
      documentType: data.documentType,
      filePath: data.filePath,
    });

    return c.json({ success: true, data: created }, 201);
  }

  static async deleteDocument(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const user = c.get("user");
    const doc = await StudentDocumentModel.findById(id);

    if (!doc) {
      throw new AppError(404, "Document not found");
    }

    if (user.role !== "admin") {
      const student = await StudentModel.findByUserId(user.id);
      if (!student || doc.studentId !== student.id) {
        throw new AppError(403, "Forbidden: Cannot delete another student's document");
      }
    }

    await StudentDocumentModel.delete(id);
    return c.json({ success: true, message: "Document deleted successfully" });
  }
}
