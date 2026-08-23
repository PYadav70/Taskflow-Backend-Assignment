import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { verifyAccessToken } from "../utils/jwt";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: "Authentication required",
      code: "AUTHENTICATION_REQUIRED",
      details: {},
    });
  }

  const parts = authHeader.split(" ");

  if (
    parts.length !== 2 ||
    parts[0] !== "Bearer" ||
    !parts[1]
  ) {
    return res.status(401).json({
      error: "Invalid authorization header",
      code: "INVALID_AUTHORIZATION_HEADER",
      details: {},
    });
  }

  const token = parts[1];

  try {
    const payload = verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      orgId: payload.orgId,
      role: payload.role,
    };

    next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired access token",
      code: "INVALID_ACCESS_TOKEN",
      details: {},
    });
  }
}