import { prisma } from "../../../lib/prisma";

export async function getJobById(jobId: string) {
  const job = await prisma.emailNotificationJob.findUnique({
    where: {
      id: jobId,
    },
    select: {
      id: true,
      status: true,
      assignmentId: true,
      taskId: true,
      userId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!job) {
    throw new Error("JOB_NOT_FOUND");
  }

  return {
    id: job.id,
    status: job.status,
    metadata: {
      assignmentId: job.assignmentId,
      taskId: job.taskId,
      userId: job.userId,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    },
  };
}