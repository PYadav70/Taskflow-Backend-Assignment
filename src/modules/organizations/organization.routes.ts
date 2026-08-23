import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";

import {
  listMembersController,
  updateMemberRoleController,
} from "./organization.controller";

const router = Router();

router.use(authMiddleware);

router.get(
  "/members",
  requireRole("org_admin"),
  listMembersController,
);

router.patch(
  "/members/:userId/role",
  requireRole("org_admin"),
  updateMemberRoleController,
);

export default router;