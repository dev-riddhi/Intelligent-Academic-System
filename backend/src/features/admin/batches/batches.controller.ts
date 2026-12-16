import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { BatchModel, SemesterModel } from "./models";

export class AdminBatchesController {
  // Batches
  static async listBatches(c: Context<AppEnv>) {
    const programId = c.req.query("programId");
    const data = programId
      ? await BatchModel.findByProgramId(programId)
      : await BatchModel.findMany();
    return c.json({ success: true, data });
  }

  static async createBatch(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      name: string;
      programId: string;
      academicYearId: string;
    };
    const created = await BatchModel.createWithSemesters(data);
    const full = await BatchModel.findById(created.id);
    return c.json({ success: true, data: full || created }, 201);
  }

  static async getBatchById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const batch = await BatchModel.findById(id);
    if (!batch) {
      return c.json({ success: false, error: "Batch not found" }, 404);
    }
    return c.json({ success: true, data: batch });
  }

  static async updateBatch(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as Partial<{
      name: string;
      programId: string;
      academicYearId: string;
    }>;
    const updated = await BatchModel.update(id, data);
    if (!updated) {
      return c.json({ success: false, error: "Batch not found" }, 404);
    }
    const full = await BatchModel.findById(updated.id);
    return c.json({ success: true, data: full || updated });
  }

  static async deleteBatch(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await BatchModel.delete(id);
    if (!deleted) {
      return c.json({ success: false, error: "Batch not found" }, 404);
    }
    return c.json({ success: true, message: "Batch deleted successfully" });
  }

  // Semesters
  static async listSemesters(c: Context<AppEnv>) {
    const batchId = c.req.query("batchId");
    const data = await SemesterModel.findMany({ batchId });
    return c.json({ success: true, data });
  }

  static async createSemester(c: Context<AppEnv>) {
    const body = c.req.valid("json" as never) as {
      batchId: string;
      name: string;
      number: number;
    };
    const created = await SemesterModel.create(body);
    const full = await SemesterModel.findById(created.id);
    return c.json({ success: true, data: full || created }, 201);
  }

  static async updateSemester(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as Partial<{
      batchId: string;
      name: string;
      number: number;
    }>;
    const updated = await SemesterModel.update(id, body);
    if (!updated) {
      return c.json({ success: false, error: "Semester not found" }, 404);
    }
    const full = await SemesterModel.findById(updated.id);
    return c.json({ success: true, data: full || updated });
  }

  static async deleteSemester(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await SemesterModel.delete(id);
    if (!deleted) {
      return c.json({ success: false, error: "Semester not found" }, 404);
    }
    return c.json({ success: true, message: "Semester deleted successfully" });
  }
}
