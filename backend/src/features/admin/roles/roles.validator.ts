import { z } from "zod";

export const createRoleSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().max(255).optional(),
  permissionIds: z.array(z.string().uuid()).refine(ids => new Set(ids).size === ids.length, "Duplicate IDs").default([]),
});

export const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().max(255).optional(),
  permissionIds: z.array(z.string().uuid()).refine(ids => new Set(ids).size === ids.length, "Duplicate IDs").optional(),
});

export const assignUserRolesSchema = z.object({
  roleIds: z.array(z.string().uuid()).refine(ids => new Set(ids).size === ids.length, "Duplicate IDs"),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignUserRolesInput = z.infer<typeof assignUserRolesSchema>;
