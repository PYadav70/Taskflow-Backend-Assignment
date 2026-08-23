import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(200, "Task title must not exceed 200 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description must not exceed 2000 characters")
    .optional(),

  status: z
    .enum(["todo", "in_progress", "review", "done"])
    .default("todo"),

  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .default("medium"),

  dueDate: z
    .coerce
    .date()
    .optional(),
});

export const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2)
    .max(200)
    .optional(),

  description: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),

  status: z
    .enum(["todo", "in_progress", "review", "done"])
    .optional(),

  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .optional(),

  dueDate: z
    .coerce
    .date()
    .nullable()
    .optional(),
});

export const taskIdSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  taskId: z.string().uuid("Invalid task ID"),
});

export const projectIdSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
});

export const taskListQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),

  status: z
    .enum(["todo", "in_progress", "review", "done"])
    .optional(),

  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .optional(),

  assignee: z
    .string()
    .uuid("Invalid assignee ID")
    .optional(),

  dueFrom: z.coerce.date().optional(),

  dueTo: z.coerce.date().optional(),
});

export const assignTaskSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
});

export type CreateTaskInput = z.infer<
  typeof createTaskSchema
>;

export type UpdateTaskInput = z.infer<
  typeof updateTaskSchema
>;

export type TaskListQuery = z.infer<
  typeof taskListQuerySchema
>;