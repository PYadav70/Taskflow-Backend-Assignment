import type { Request, Response } from "express";

import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  projectIdSchema,
  taskListQuerySchema,
  assignTaskSchema,
} from "./task.schema";

import {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignUserToTask,
  unassignUserFromTask,
  getProjectDashboard,
} from "./task.service";

export async function createTaskController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

const { projectId } = projectIdSchema.parse(
  req.params,
);

const input = createTaskSchema.parse(req.body);

const task = await createTask(
  req.user.orgId,
  projectId,
  input,
);

    return res.status(201).json({
      data: task,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "PROJECT_NOT_FOUND") {
        return res.status(404).json({
          error: "Project not found",
          code: "PROJECT_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Create task error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function listTasksController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

  const { projectId } = projectIdSchema.parse(
  req.params,
);

const query = taskListQuerySchema.parse(req.query);

const result = await listTasks(
  req.user.orgId,
  projectId,
  query,
);

    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "PROJECT_NOT_FOUND") {
        return res.status(404).json({
          error: "Project not found",
          code: "PROJECT_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("List tasks error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function getTaskController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

    const { projectId, taskId } =
      taskIdSchema.parse(req.params);

    const task = await getTaskById(
      req.user.orgId,
      projectId,
      taskId,
    );

    return res.status(200).json({
      data: task,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "TASK_NOT_FOUND") {
        return res.status(404).json({
          error: "Task not found",
          code: "TASK_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Get task error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function updateTaskController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

    const { projectId, taskId } =
      taskIdSchema.parse(req.params);

    const input = updateTaskSchema.parse(req.body);

    const task = await updateTask(
      req.user.orgId,
      projectId,
      taskId,
      input,
    );

    return res.status(200).json({
      data: task,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "TASK_NOT_FOUND") {
        return res.status(404).json({
          error: "Task not found",
          code: "TASK_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Update task error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function deleteTaskController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

    const { projectId, taskId } =
      taskIdSchema.parse(req.params);

    const result = await deleteTask(
      req.user.orgId,
      projectId,
      taskId,
    );

    return res.status(200).json({
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "TASK_NOT_FOUND") {
        return res.status(404).json({
          error: "Task not found",
          code: "TASK_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Delete task error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function assignTaskController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

    const { projectId, taskId } =
      taskIdSchema.parse(req.params);

    const { userId } = assignTaskSchema.parse(req.body);

    const assignment = await assignUserToTask(
      req.user.orgId,
      projectId,
      taskId,
      userId,
    );

    return res.status(201).json({
      data: assignment,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "TASK_NOT_FOUND") {
        return res.status(404).json({
          error: "Task not found",
          code: "TASK_NOT_FOUND",
          details: {},
        });
      }

      if (error.message === "USER_NOT_IN_ORGANIZATION") {
        return res.status(403).json({
          error: "User does not belong to this organization",
          code: "USER_NOT_IN_ORGANIZATION",
          details: {},
        });
      }
    }

    console.error("Assign task error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function unassignTaskController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

    const { projectId, taskId } =
      taskIdSchema.parse(req.params);

    const { userId } = assignTaskSchema.parse(req.body);

    const result = await unassignUserFromTask(
      req.user.orgId,
      projectId,
      taskId,
      userId,
    );

    return res.status(200).json({
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "TASK_NOT_FOUND") {
        return res.status(404).json({
          error: "Task not found",
          code: "TASK_NOT_FOUND",
          details: {},
        });
      }

      if (error.message === "ASSIGNMENT_NOT_FOUND") {
        return res.status(404).json({
          error: "Assignment not found",
          code: "ASSIGNMENT_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Unassign task error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function projectDashboardController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

const { projectId } = projectIdSchema.parse(
  req.params,
);

 const dashboard = await getProjectDashboard(
  req.user.orgId,
  projectId,
);

    return res.status(200).json({
      data: dashboard,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PROJECT_NOT_FOUND"
    ) {
      return res.status(404).json({
        error: "Project not found",
        code: "PROJECT_NOT_FOUND",
        details: {},
      });
    }

    console.error("Project dashboard error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}