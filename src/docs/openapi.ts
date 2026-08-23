const openapiDocument = {
  openapi: "3.0.3",

  info: {
    title: "TaskFlow API",
    version: "1.0.0",
    description: "TaskFlow Backend REST API",
  },

  servers: [
    {
      url: "http://localhost:4000",
      description: "Local development server",
    },
  ],

  tags: [
    { name: "Health" },
    { name: "Authentication" },
    { name: "Organizations" },
    { name: "Projects" },
    { name: "Tasks" },
    { name: "Jobs" },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },

    schemas: {
      Error: {
        type: "object",
        properties: {
          error: {
            type: "string",
          },
          code: {
            type: "string",
          },
          details: {
            type: "object",
          },
        },
      },

      Project: {
        type: "object",
        properties: {
          id: { type: "string" },
          organizationId: { type: "string" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },

      Task: {
        type: "object",
        properties: {
          id: { type: "string" },
          projectId: { type: "string" },
          title: { type: "string" },
          description: { type: "string", nullable: true },
          status: {
            type: "string",
            enum: ["todo", "in_progress", "review", "done"],
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
          },
          dueDate: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
        },
      },
    },
  },

  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        responses: {
          "200": {
            description: "API is healthy",
          },
        },
      },
    },

    "/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "User registered successfully",
          },
          "400": {
            description: "Validation error",
          },
        },
      },
    },

    "/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
          },
          "401": {
            description: "Invalid credentials",
          },
        },
      },
    },

    "/projects": {
      get: {
        tags: ["Projects"],
        summary: "List projects",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "page",
            in: "query",
            schema: { type: "integer", default: 1 },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 20 },
          },
        ],
        responses: {
          "200": {
            description: "Projects returned successfully",
          },
          "401": {
            description: "Authentication required",
          },
        },
      },

      post: {
        tags: ["Projects"],
        summary: "Create project",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Project created",
          },
        },
      },
    },

    "/projects/{id}": {
      get: {
        tags: ["Projects"],
        summary: "Get project",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "Project returned",
          },
          "404": {
            description: "Project not found",
          },
        },
      },

      put: {
        tags: ["Projects"],
        summary: "Update project",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "Project updated",
          },
        },
      },

      delete: {
        tags: ["Projects"],
        summary: "Delete project",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "Project deleted",
          },
        },
      },
    },

    "/projects/{projectId}/tasks": {
      get: {
        tags: ["Tasks"],
        summary: "List project tasks",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "projectId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
          {
            name: "status",
            in: "query",
            schema: {
              type: "string",
              enum: ["todo", "in_progress", "review", "done"],
            },
          },
          {
            name: "priority",
            in: "query",
            schema: {
              type: "string",
              enum: ["low", "medium", "high", "urgent"],
            },
          },
          {
            name: "assignee",
            in: "query",
            schema: { type: "string" },
          },
          {
            name: "page",
            in: "query",
            schema: { type: "integer", default: 1 },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 20 },
          },
        ],
        responses: {
          "200": {
            description: "Tasks returned",
          },
        },
      },

      post: {
        tags: ["Tasks"],
        summary: "Create task",
        security: [{ bearerAuth: [] }],
        responses: {
          "201": {
            description: "Task created",
          },
        },
      },
    },

    "/tasks/{taskId}": {
      get: {
        tags: ["Tasks"],
        summary: "Get task",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Task returned",
          },
        },
      },

      put: {
        tags: ["Tasks"],
        summary: "Update task",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Task updated",
          },
        },
      },

      delete: {
        tags: ["Tasks"],
        summary: "Delete task",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Task deleted",
          },
        },
      },
    },

    "/tasks/{taskId}/assign": {
      post: {
        tags: ["Tasks"],
        summary: "Assign user to task",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "User assigned and notification queued",
          },
          "403": {
            description: "User belongs to another organization",
          },
        },
      },
    },

    "/tasks/{taskId}/unassign": {
      post: {
        tags: ["Tasks"],
        summary: "Unassign user from task",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "User unassigned",
          },
        },
      },
    },

    "/jobs/{id}": {
      get: {
        tags: ["Jobs"],
        summary: "Get background job status",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "Job status",
          },
          "404": {
            description: "Job not found",
          },
        },
      },
    },
  },
};

export default openapiDocument;