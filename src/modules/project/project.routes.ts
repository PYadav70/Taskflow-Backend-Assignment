import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";

import {createProjectController,listProjectsController,getProjectController,updateProjectController,deleteProjectController,} from "./project.controller";

const router = Router();

// All project endpoints require authentication.
router.use(authMiddleware);

// Any authenticated organization member can create a project.
router.post("/", createProjectController);

// Any authenticated organization member can list projects.
router.get("/", listProjectsController);

// Any authenticated organization member can view a project
// belonging to their organization.
router.get("/:projectId", getProjectController);

// Only organization admins can delete projects.
router.delete("/:projectId",requireRole("org_admin"),deleteProjectController,);

router.patch("/:projectId",updateProjectController,);

export default router;