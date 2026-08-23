import { Request, Response } from "express";
import { registerSchema, loginSchema } from "./auth.schema";
import { registerUser, loginUser,refreshAccessToken,logoutUser } from "./auth.service";


export async function registerController(
  req: Request,
  res: Response,
) {
  try {
    // Validate incoming request body.
    const input = registerSchema.parse(req.body);

    // Execute registration business logic.
    const result = await registerUser(input);

    return res.status(201).json({
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EMAIL_ALREADY_EXISTS") {
        return res.status(409).json({
          error: "Email already registered",
          code: "EMAIL_ALREADY_EXISTS",
          details: {},
        });
      }

      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: error,
        });
      }
    }

    console.error("Register error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function loginController(
  req: Request,
  res: Response,
) {
  try {
    const input = loginSchema.parse(req.body);

    const result = await loginUser(input);

    return res.status(200).json({
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_CREDENTIALS") {
        return res.status(401).json({
          error: "Invalid email or password",
          code: "INVALID_CREDENTIALS",
          details: {},
        });
      }

      if (error.message === "ORGANIZATION_MEMBERSHIP_NOT_FOUND") {
        return res.status(403).json({
          error: "Organization membership not found",
          code: "ORGANIZATION_MEMBERSHIP_NOT_FOUND",
          details: {},
        });
      }

      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: error,
        });
      }
    }

    console.error("Login error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function refreshController(
  req: Request,
  res: Response,
) {
  try {
    const { refreshToken } = req.body;

    if (
      typeof refreshToken !== "string" ||
      refreshToken.length === 0
    ) {
      return res.status(400).json({
        error: "Refresh token is required",
        code: "REFRESH_TOKEN_REQUIRED",
        details: {},
      });
    }

    const result = await refreshAccessToken(refreshToken);

    return res.status(200).json({
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === "INVALID_REFRESH_TOKEN" ||
        error.message === "REFRESH_TOKEN_REVOKED" ||
        error.message === "REFRESH_TOKEN_EXPIRED"
      ) {
        return res.status(401).json({
          error: "Invalid or expired refresh token",
          code: "INVALID_REFRESH_TOKEN",
          details: {},
        });
      }

      if (
        error.message ===
        "ORGANIZATION_MEMBERSHIP_NOT_FOUND"
      ) {
        return res.status(403).json({
          error: "Organization membership not found",
          code: "ORGANIZATION_MEMBERSHIP_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Refresh token error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}

export async function logoutController(
  req: Request,
  res: Response,
) {
  try {
    const { refreshToken } = req.body;

    if (
      typeof refreshToken !== "string" ||
      refreshToken.length === 0
    ) {
      return res.status(400).json({
        error: "Refresh token is required",
        code: "REFRESH_TOKEN_REQUIRED",
        details: {},
      });
    }

    const result = await logoutUser(refreshToken);

    return res.status(200).json({
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === "INVALID_REFRESH_TOKEN" ||
        error.message === "REFRESH_TOKEN_REVOKED"
      ) {
        return res.status(401).json({
          error: "Invalid refresh token",
          code: "INVALID_REFRESH_TOKEN",
          details: {},
        });
      }
    }

    console.error("Logout error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}


export function meController(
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

  return res.status(200).json({
    data: {
      userId: req.user.id,
      orgId: req.user.orgId,
      role: req.user.role,
    },
  });
}

export function adminTestController(
  req: Request,
  res: Response,
) {
  return res.status(200).json({
    data: {
      message: "Admin access granted",
      userId: req.user?.id,
      orgId: req.user?.orgId,
      role: req.user?.role,
    },
  });
}