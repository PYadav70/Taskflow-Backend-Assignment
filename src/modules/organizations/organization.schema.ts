import { z } from "zod";

export const memberIdSchema = z.object({
  userId: z.string().uuid(),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(["org_admin", "member"]),
});

export type UpdateMemberRoleInput = z.infer<
  typeof updateMemberRoleSchema
>;