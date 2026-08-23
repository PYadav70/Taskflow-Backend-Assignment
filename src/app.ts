import express from "express";
import cors from "cors";
import helmet from "helmet";
import taskRoutes from "./modules/tasks/task.routes";
import authRoutes from "./modules/auth/auth.routes.js";
import projectRoutes from "./modules/project/project.routes.js";
import organizationRoutes from "./modules/organizations/organization.routes.js";
const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json());

app.get("/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    service: "taskflow-api",
  });
});


app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);
app.use("/organizations",organizationRoutes,);
app.use("/", taskRoutes);

export default app;
