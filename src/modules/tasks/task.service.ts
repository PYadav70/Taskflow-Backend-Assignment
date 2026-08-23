import { prisma } from "../../../lib/prisma";
import type {CreateTaskInput,UpdateTaskInput,TaskListQuery,} from "./task.schema";
import { emailNotificationQueue } from "../../jobs/notification.queue";
async function getOrganizationProject(
  orgId: string,
  projectId: string,
) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      organizationId: orgId,
      deletedAt: null,
    },
  });
}

async function getOrganizationTask(
  orgId: string,
  projectId: string,
  taskId: string,
) {
  return prisma.task.findFirst({
    where: {
      id: taskId,
      projectId,
      deletedAt: null,
      project: {
        organizationId: orgId,
        deletedAt: null,
      },
    },
  });
}

/**
 * Create a task.
 *
 * The project is looked up using organizationId so a user
 * cannot create a task inside another organization's project.
 */
export async function createTask(
  orgId: string,
  projectId: string,
  input: CreateTaskInput,
) {
  const project = await getOrganizationProject(
    orgId,
    projectId,
  );

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  return prisma.task.create({
    data: {
      projectId,
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate,
    },
  });
}


export async function listTasks(
  orgId: string,
  projectId: string,
  query: TaskListQuery,
) {
  const project = await getOrganizationProject(
    orgId,
    projectId,
  );

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  const {
    page,
    limit,
    status,
    priority,
    assignee,
    dueFrom,
    dueTo,
  } = query;

  const skip = (page - 1) * limit;

  const where = {
    projectId,
    deletedAt: null,

    ...(status !== undefined && {
      status,
    }),

    ...(priority !== undefined && {
      priority,
    }),

    ...(assignee !== undefined && {
      assignments: {
        some: {
          userId: assignee,
        },
      },
    }),

    ...(dueFrom !== undefined || dueTo !== undefined
      ? {
          dueDate: {
            ...(dueFrom !== undefined && {
              gte: dueFrom,
            }),

            ...(dueTo !== undefined && {
              lte: dueTo,
            }),
          },
        }
      : {}),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        assignments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),

    prisma.task.count({
      where,
    }),
  ]);

  return {
    data: tasks,
    total,
    page,
    limit,
  };
}

/**
 * Get one task while enforcing organization isolation.
 */
export async function getTaskById(
  orgId: string,
  projectId: string,
  taskId: string,
) {
  const task = await getOrganizationTask(
    orgId,
    projectId,
    taskId,
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  return prisma.task.findUnique({
    where: {
      id: task.id,
    },
    include: {
      assignments: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });
}

/**
 * Update a task.
 *
 * The task must belong to a project in the authenticated
 * organization.
 */
export async function updateTask(
  orgId: string,
  projectId: string,
  taskId: string,
  input: UpdateTaskInput,
) {
  const task = await getOrganizationTask(
    orgId,
    projectId,
    taskId,
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  return prisma.task.update({
    where: {
      id: task.id,
    },
    data: {
      ...(input.title !== undefined && {
        title: input.title,
      }),

      ...(input.description !== undefined && {
        description: input.description,
      }),

      ...(input.status !== undefined && {
        status: input.status,
      }),

      ...(input.priority !== undefined && {
        priority: input.priority,
      }),

      ...(input.dueDate !== undefined && {
        dueDate: input.dueDate,
      }),
    },
  });
}

/**
 * Soft-delete a task.
 *
 * We use deletedAt because your Prisma schema already provides
 * the field and the assignment requires clean REST behavior.
 */
export async function deleteTask(
  orgId: string,
  projectId: string,
  taskId: string,
) {
  const task = await getOrganizationTask(
    orgId,
    projectId,
    taskId,
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  await prisma.task.update({
    where: {
      id: task.id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  return {
    message: "Task deleted successfully",
  };
}

/**
 * Assign a user to a task.
 *
 * Both the task and user must belong to the same organization.
 */
export async function assignUserToTask(
  orgId: string,
  projectId: string,
  taskId: string,
  userId: string,
) {
  const task = await getOrganizationTask(
    orgId,
    projectId,
    taskId,
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  const membership = await prisma.orgMember.findFirst({
    where: {
      organizationId: orgId,
      userId,
    },
  });

  if (!membership) {
    throw new Error("USER_NOT_IN_ORGANIZATION");
  }

  const result = await prisma.$transaction(async (tx) => {
    const assignment = await tx.taskAssignment.create({
      data: {
        taskId,
        userId,
      },
    });

    const notificationJob =
      await tx.emailNotificationJob.create({
        data: {
          assignmentId: assignment.id,
          taskId,
          userId,
          status: "pending",
        },
      });

    return {
      assignment,
      notificationJob,
    };
  });

  try {
    await emailNotificationQueue.add(
      "task-assigned",
      {
        assignmentId: result.assignment.id,
        taskId,
        userId,
        projectId,
      },
      {
        jobId: result.notificationJob.id,
      },
    );
  } catch (error) {
    console.error(
      "Failed to enqueue email notification:",
      error,
    );

    // The assignment and durable notification record already
    // exist in PostgreSQL. The notification can be retried
    // later by the job dispatcher.
    throw new Error("NOTIFICATION_ENQUEUE_FAILED");
  }

  return prisma.taskAssignment.findUnique({
    where: {
      id: result.assignment.id,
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
  });
}

/**
 * Remove a user assignment from a task.
 */
export async function unassignUserFromTask(
  orgId: string,
  projectId: string,
  taskId: string,
  userId: string,
) {
  const task = await getOrganizationTask(
    orgId,
    projectId,
    taskId,
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  const assignment = await prisma.taskAssignment.findFirst({
    where: {
      taskId,
      userId,
    },
  });

  if (!assignment) {
    throw new Error("ASSIGNMENT_NOT_FOUND");
  }

  await prisma.taskAssignment.delete({
    where: {
      id: assignment.id,
    },
  });

  return {
    message: "User unassigned successfully",
  };
}

/**
 * Project dashboard.
 *
 * Counts active tasks grouped by status.
 */
export async function getProjectDashboard(
  orgId: string,
  projectId: string,
) {
  const project = await getOrganizationProject(
    orgId,
    projectId,
  );

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  const grouped = await prisma.task.groupBy({
    by: ["status"],
    where: {
      projectId,
      deletedAt: null,
    },
    _count: {
      _all: true,
    },
  });

  const counts = {
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };

  for (const item of grouped) {
    counts[item.status] = item._count._all;
  }

  return {
    projectId,
    counts,
  };
}