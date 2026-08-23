-- CreateTable
CREATE TABLE "EmailNotificationJob" (
    "id" UUID NOT NULL,
    "assignmentId" UUID NOT NULL,
    "taskId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailNotificationJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EmailNotificationJob_assignmentId_idx" ON "EmailNotificationJob"("assignmentId");

-- CreateIndex
CREATE INDEX "EmailNotificationJob_status_idx" ON "EmailNotificationJob"("status");

-- CreateIndex
CREATE INDEX "EmailNotificationJob_createdAt_idx" ON "EmailNotificationJob"("createdAt");

-- AddForeignKey
ALTER TABLE "EmailNotificationJob" ADD CONSTRAINT "EmailNotificationJob_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "TaskAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailNotificationJob" ADD CONSTRAINT "EmailNotificationJob_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailNotificationJob" ADD CONSTRAINT "EmailNotificationJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
