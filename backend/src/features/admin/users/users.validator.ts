import { z } from "zod";

export const queryUsersSchema = z.object({
  userType: z.enum(["admin", "employee", "student"]).optional(),
  q: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const resetPasswordParams = z.object({ id: z.string().uuid() });

export const createAdminSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  userName: z.string().trim().min(3).max(50).toLowerCase(),
  email: z.string().trim().email().max(255).toLowerCase(),
  password: z.string().min(12).refine(value => value.trim().length >= 12 && Buffer.byteLength(value) <= 72,
    "Use at least 12 characters and at most 72 bytes."),
}).strict();

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
