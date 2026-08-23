import type { Request, Response } from "express";

import { createProjectSchema, updateProjectSchema, projectIdSchema,projectPaginationSchema,} from "./project.schema";

import {createProject,getProjectsByOrganization,getProjectById,updateProject,deleteProject,} from "./project.service";

export async function createProjectController(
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

    

    const input = createProjectSchema.parse(req.body);

    const project = await createProject(
      req.user.orgId,
      input,
    );

    return res.status(201).json({
      data: project,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return res.status(400).json({
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        details: error,
      });
    }

    console.error("Create project error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function listProjectsController(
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

    const { page, limit } =
      projectPaginationSchema.parse(req.query);

    const result = await getProjectsByOrganization(
      req.user.orgId,
      page,
      limit,
    );

    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return res.status(400).json({
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        details: {},
      });
    }

    console.error("List projects error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function getProjectController(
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

    const project = await getProjectById(
      req.user.orgId,
      projectId,
    );

    if (!project) {
      return res.status(403).json({
        error: "Forbidden",
        code: "FORBIDDEN",
        details: {},
      });
    }

    return res.status(200).json({
      data: project,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return res.status(400).json({
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        details: error,
      });
    }

    console.error("Get project error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function deleteProjectController(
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

    const result = await deleteProject(
      req.user.orgId,
      projectId,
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
          details: error,
        });
      }

      if (error.message === "PROJECT_NOT_FOUND") {
        return res.status(403).json({
          error: "Forbidden",
          code: "FORBIDDEN",
          details: {},
        });
      }
    }

    console.error("Delete project error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function updateProjectController(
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

    const input = updateProjectSchema.parse(req.body);

    const project = await updateProject(
      req.user.orgId,
      projectId,
      input,
    );

    return res.status(200).json({
      data: project,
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

    console.error("Update project error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}