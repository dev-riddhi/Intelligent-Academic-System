import { z } from "zod";
export const uploadDocumentSchema = z.object({ documentName: z.string().min(2).max(150), documentType: z.string().min(2).max(50), filePath: z.string().min(2).max(512) });
