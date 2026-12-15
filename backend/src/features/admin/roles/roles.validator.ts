import { z } from "zod";

export const createRoleSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(255).optional(),
  permissionIds: z.array(z.string().uuid()).default([]),
});

export const updateRoleSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(255).optional(),
  permissionIds: z.array(z.string().uuid()).optional(),
});

export const assignUserRolesSchema = z.object({
  roleIds: z.array(z.string().uuid()),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignUserRolesInput = z.infer<typeof assignUserRolesSchema>;
