import type { NextFunction, Request, Response } from "express";

import type { AuthenticatedUser } from "../modules/auth/auth.types";

type UserRole = AuthenticatedUser["role"];

export function requireRole(...allowedRoles: UserRole[]) {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({
        error: "Authentication required",
        code: "AUTHENTICATION_REQUIRED",
        details: {},
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Forbidden",
        code: "FORBIDDEN",
        details: {},
      });
    }

    next();
  };
}