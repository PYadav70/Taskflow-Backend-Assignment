import { prisma } from "../../../lib/prisma";
import type { CreateProjectInput,UpdateProjectInput } from "./project.schema";

export async function createProject(
  orgId: string,
  input: CreateProjectInput,
) {
  return prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      organizationId: orgId,
    },
  });
}

export async function getProjectsByOrganization(
  orgId: string,
  page: number,
  limit: number,
) {
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where: {
        organizationId: orgId,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),

    prisma.project.count({
      where: {
        organizationId: orgId,
      },
    }),
  ]);

  return {
    data: projects,
    total,
    page,
    limit,
  };
}

export async function getProjectById(
  orgId: string,
  projectId: string,
) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      organizationId: orgId,
    },
  });
}

export async function deleteProject(
  orgId: string,
  projectId: string,
) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      organizationId: orgId,
    },
  });

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  await prisma.project.delete({
    where: {
      id: project.id,
    },
  });

  return {
    message: "Project deleted successfully",
  };
}

export async function updateProject(
  orgId: string,
  projectId: string,
  input: UpdateProjectInput,
) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      organizationId: orgId,
    },
  });

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  return prisma.project.update({
    where: {
      id: project.id,
    },
    data: {
      ...(input.name !== undefined && {
        name: input.name,
      }),

      ...(input.description !== undefined && {
        description: input.description,
      }),
    },
  });
}