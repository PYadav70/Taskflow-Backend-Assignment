import { Worker, Job } from "bullmq";
import { redisConnection } from "../../lib/redis.js";
import { prisma } from "../../lib/prisma.js";
import {EMAIL_NOTIFICATION_QUEUE,emailDeadLetterQueue,type TaskAssignedJobData,} from "./notification.queue.js";

async function sendMockEmail(
  to: string,
  subject: string,
  body: string,
) {
  console.log("");
  console.log("MOCK EMAIL");
  console.log("To:", to);
  console.log("Subject:", subject);
  console.log("Body:", body);
  console.log("");

}

async function processTaskAssignedJob(
  job: Job<TaskAssignedJobData>,
) {
  const {
    assignmentId,
    taskId,
    userId,
  } = job.data;

  await prisma.emailNotificationJob.update({
    where: {
      id: job.id!,
    },
    data: {
      status: "active",
    },
  });

  try {
    const notification =
      await prisma.emailNotificationJob.findUnique({
        where: {
          id: assignmentId,
        },
        include: {
          user: true,
          task: true,
        },
      });

    if (!notification) {
      throw new Error(
        "EMAIL_NOTIFICATION_JOB_NOT_FOUND",
      );
    }

    await sendMockEmail(
      notification.user.email,
      `Task assigned: ${notification.task.title}`,
      `You have been assigned to task "${notification.task.title}".`,
    );

    await prisma.emailNotificationJob.update({
      where: {
        id: assignmentId,
      },
      data: {
        status: "completed",
      },
    });
    } catch (error) {
  console.error(
    `Email job ${job.id} failed:`,
    error,
  );

  const finalAttempt =
    job.attemptsMade + 1 >= 4;

  if (finalAttempt) {
    await prisma.emailNotificationJob.update({
      where: {
        id: job.id!,
      },
      data: {
        status: "failed",
      },
    });

    await emailDeadLetterQueue.add(
      "task-assigned-dead-letter",
      job.data,
      {
        jobId: `dlq-${job.id}`,
      },
    );
  } else {
    await prisma.emailNotificationJob.update({
      where: {
        id: job.id!,
      },
      data: {
        status: "pending",
      },
    });
  }

  throw error;
}
}

export const emailWorker =
  new Worker<TaskAssignedJobData>(
    EMAIL_NOTIFICATION_QUEUE,
    processTaskAssignedJob,
    {
      connection: redisConnection,
      concurrency: 5,
    },
  );

emailWorker.on("completed", (job) => {
  console.log(
    `Email job completed: ${job.id}`,
  );
});

emailWorker.on("failed", (job, error) => {
  console.error(
    `Email job failed: ${job?.id}`,
    error,
  );
});

emailWorker.on("error", (error) => {
  console.error(
    "Email worker error:",
    error,
  );
});

console.log(
  "Email notification worker started",
);