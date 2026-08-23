import type { Request, Response } from "express";

import {
  memberIdSchema,
  updateMemberRoleSchema,
} from "./organization.schema";

import {
  listOrganizationMembers,
  updateMemberRole,
} from "./organization.service";

export async function listMembersController(
  req: Request,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      error: "Authentication required",
      code: "AUTHENTICATION_REQUIRED",
      details: {},
    });
  }

  const members = await listOrganizationMembers(
    req.user.orgId,
  );

  return res.status(200).json({
    data: members,
  });
}

export async function updateMemberRoleController(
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

    const { userId } = memberIdSchema.parse(req.params);

    const input = updateMemberRoleSchema.parse(req.body);

    const member = await updateMemberRole(
      req.user.orgId,
      userId,
      input,
    );

    return res.status(200).json({
      data: member,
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

      if (error.message === "MEMBER_NOT_FOUND") {
        return res.status(403).json({
          error: "Forbidden",
          code: "FORBIDDEN",
          details: {},
        });
      }
    }

    console.error(error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}