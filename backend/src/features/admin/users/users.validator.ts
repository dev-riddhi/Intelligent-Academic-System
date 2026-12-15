import { z } from "zod";
export const queryUsersSchema = z.object({ role: z.enum(["admin", "employee", "student"]).optional(), q: z.string().optional(), page: z.coerce.number().min(1).default(1), limit: z.coerce.number().min(1).max(100).default(20) });
