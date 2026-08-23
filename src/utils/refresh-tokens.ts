import crypto from "node:crypto";

const REFRESH_TOKEN_BYTES = 64;

export function generateRefreshToken(): string {
  return crypto
    .randomBytes(REFRESH_TOKEN_BYTES)
    .toString("hex");
}

export function hashRefreshToken(
  refreshToken: string,
): string {
  return crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");
}

export function getRefreshTokenExpiry(): Date {
  const expiresAt = new Date();

  expiresAt.setDate(
    expiresAt.getDate() + 7,
  );

  return expiresAt;
}