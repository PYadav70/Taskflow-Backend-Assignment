import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

export type AuthTokenPayload = {
  sub: string;
  orgId: string;
  role: "org_admin" | "member";
};

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

const JWT_SECRET_VALUE: string = JWT_SECRET;

const ACCESS_TOKEN_EXPIRES_IN: SignOptions["expiresIn"] = "15m";

export function generateAccessToken(
  payload: AuthTokenPayload,
): string {
  return jwt.sign(payload, JWT_SECRET_VALUE, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
}

export function verifyAccessToken(
  token: string,
): AuthTokenPayload {
  const decoded = jwt.verify(token, JWT_SECRET_VALUE);

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.sub !== "string" ||
    typeof decoded.orgId !== "string" ||
    (decoded.role !== "org_admin" && decoded.role !== "member")
  ) {
    throw new Error("Invalid access token payload");
  }

  return {
    sub: decoded.sub,
    orgId: decoded.orgId,
    role: decoded.role,
  };
}