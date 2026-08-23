import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { getJobController } from "./job.controller";

const router = Router();

router.get(
  "/jobs/:id",
  authMiddleware,
  getJobController,
);

export default router;