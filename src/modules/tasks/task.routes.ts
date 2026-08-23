import { Router } from "express";

import {createTaskController,listTasksController,getTaskController,updateTaskController,deleteTaskController,assignTaskController,unassignTaskController,projectDashboardController,} from "./task.controller";

import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.use(authMiddleware);

// Task CRUD
router.post("/projects/:projectId/tasks",createTaskController,);

router.get("/projects/:projectId/tasks",listTasksController,);

router.get("/projects/:projectId/tasks/:taskId",getTaskController,);

router.patch("/projects/:projectId/tasks/:taskId",updateTaskController,);

router.delete("/projects/:projectId/tasks/:taskId",deleteTaskController,);

// Assignment
router.post("/projects/:projectId/tasks/:taskId/assign",assignTaskController,);

router.delete("/projects/:projectId/tasks/:taskId/assign",unassignTaskController,);

// Dashboard
router.get("/projects/:projectId/dashboard",projectDashboardController,);

export default router;