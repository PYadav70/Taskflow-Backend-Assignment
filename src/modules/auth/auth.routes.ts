import { Router } from "express";

import {
  registerController,
  loginController,
  refreshController,
  logoutController,
  meController,
 adminTestController,
} from "./auth.controller";
import { requireRole } from "../../middleware/rbac.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { authRateLimiter } from "../../middleware/auth-rate-limit.middleware";
const router = Router();

router.post("/register",authRateLimiter, registerController);
router.post("/login",authRateLimiter ,loginController);
router.post("/refresh",authRateLimiter, refreshController);
router.post("/logout",authRateLimiter, logoutController);
router.get("/me", authMiddleware, meController);
router.get("/admin-test",authMiddleware,requireRole("org_admin"),adminTestController,);
export default router;