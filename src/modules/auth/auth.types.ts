import type { Request } from "express";

export type AuthenticatedUser = {
  id: string;
  orgId: string;
  role: "org_admin" | "member";
};

export type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
};