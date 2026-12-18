import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { BatchModel } from "./models";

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
      totalFee?: number;
    };
    const created = await BatchModel.createWithSemesters({
      name: data.name,
      programId: data.programId,
      academicYearId: data.academicYearId,
      totalFee: Number(data.totalFee ?? 0).toFixed(2),
    });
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
      totalFee: number;
    }>;
    const { totalFee, ...rest } = data;
    const updated = await BatchModel.update(id, {
      ...rest,
      ...(totalFee !== undefined ? { totalFee: Number(totalFee).toFixed(2) } : {}),
    });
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
}
