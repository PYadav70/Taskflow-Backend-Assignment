import { prisma } from "../../../lib/prisma";
import type { UpdateMemberRoleInput } from "./organization.schema";

export async function listOrganizationMembers(
  orgId: string,
) {
  return prisma.orgMember.findMany({
    where: {
      organizationId: orgId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}

export async function updateMemberRole(
  orgId: string,
  userId: string,
  input: UpdateMemberRoleInput,
) {
  const membership = await prisma.orgMember.findFirst({
    where: {
      organizationId: orgId,
      userId,
    },
  });

  if (!membership) {
    throw new Error("MEMBER_NOT_FOUND");
  }

  return prisma.orgMember.update({
    where: {
      id: membership.id,
    },
    data: {
      role: input.role,
    },
  });
}