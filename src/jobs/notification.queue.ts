import { Queue } from "bullmq";
import { redisConnection } from "../../lib/redis.js";

export const EMAIL_NOTIFICATION_QUEUE =
  "email-notifications";

export interface TaskAssignedJobData {
  assignmentId: string;
  taskId: string;
  userId: string;
  projectId: string;
}

export const emailNotificationQueue =
  new Queue<TaskAssignedJobData>(
    EMAIL_NOTIFICATION_QUEUE,
    {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 4,

        backoff: {
          type: "exponential",
          delay: 1000,
        },

        removeOnComplete: false,
        removeOnFail: false,
      },
    },
  );

  export const EMAIL_NOTIFICATION_DLQ =
  "email-notifications-dlq";

export const emailDeadLetterQueue =
  new Queue<TaskAssignedJobData>(
    EMAIL_NOTIFICATION_DLQ,
    {
      connection: redisConnection,
      defaultJobOptions: {
        removeOnComplete: false,
        removeOnFail: false,
      },
    },
  );