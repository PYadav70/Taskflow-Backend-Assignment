# TaskFlow Backend — System Architecture

## 1. Project Overview

TaskFlow is a multi-tenant task management backend API built using Node.js, Express.js, TypeScript, PostgreSQL, Prisma ORM, Redis, and BullMQ.

The backend provides authentication, organization management, project management, task management, task assignment, background email notifications, role-based authorization, validation, pagination, API documentation, and automated testing.

### Main Features

- User registration and login
- JWT-based authentication
- Refresh token support
- Logout
- Current-user endpoint
- Role-based access control
- Organization-based multi-tenancy
- Project CRUD operations
- Task CRUD operations
- Task assignment and unassignment
- Task filtering and pagination
- Project/task dashboard
- Background email notification jobs
- Redis and BullMQ worker
- Request validation
- Authentication rate limiting
- Security headers using Helmet
- CORS support
- Swagger/OpenAPI documentation
- Unit tests
- Integration tests
- Dedicated test database
- Docker-based development environment

---

# 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| TypeScript | Type-safe development |
| Express.js | REST API framework |
| PostgreSQL | Primary relational database |
| Prisma | ORM and database migrations |
| Redis | Queue and background-job infrastructure |
| BullMQ | Background job processing |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin request handling |
| express-rate-limit | Rate limiting |
| Docker | Containerized services |
| Vitest | Automated testing |
| Swagger/OpenAPI | API documentation |

---

# 3. High-Level Architecture

```text
                         CLIENT
                           |
                           | HTTP / REST
                           v
                  +-------------------+
                  |    Express API    |
                  |      Server       |
                  +-------------------+
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
      Authentication    Projects          Tasks
        Module           Module           Module
          |                |                |
          +----------------+----------------+
                           |
                           v
                    Prisma ORM
                           |
                           v
                  +-------------------+
                  |    PostgreSQL     |
                  |     Database      |
                  +-------------------+

                           |
                           | Background Jobs
                           v
                    +-------------+
                    |    Redis    |
                    +-------------+
                           |
                           v
                      +---------+
                      | BullMQ  |
                      +---------+
                           |
                           v
                  +------------------+
                  |  Email Worker    |
                  +------------------+



 #4.ProjectStructure   

    Taskflow-Backend/
│
├── src/
│   ├── jobs/
│   │   └── email.worker.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── auth-rate-limit.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   └── ...
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── organizations/
│   │   ├── project/
│   │   ├── tasks/
│   │   └── jobs/
│   │
│   ├── lib/
│   │   ├── prisma
│   │   └── redis
│   │
│   ├── docs/
│   │   └── openapi
│   │
│   ├── app.ts
│   └── server.ts
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── prisma.config.*
├── README.md
└── architecture.md     

#Application Layers
HTTP Request
     |
     v
Middleware
     |
     v
Controller
     |
     v
Service
     |
     v
Prisma
     |
     v
PostgreSQL

#Authentication Architecture
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /auth/me
GET  /auth/admin-test

#Authentication Flow
                    User
                     |
                     | Register / Login
                     v
              Auth Controller
                     |
                     v
                Auth Service
                     |
          +----------+----------+
          |                     |
          v                     v
     bcryptjs              JWT Tokens
          |                     |
          +----------+----------+
                     |
                     v
                   Client


Refresh Token Architecture
Client
  |
  | Access token expired
  v
POST /auth/refresh
  |
  v
Refresh Token Validation
  |
  v
Generate New Access Token
  |
  v
Return Token

#Multi-Tenant Architecture
Organization
     |
     +---- OrgMember
              |
              +---- User

           Organization
     |
     +---- Project
             |
             +---- Task   

Tenant Isolation
HTTP Request
     |
     v
Authentication
     |
     v
Identify User
     |
     v
Identify User Organization
     |
     v
Check Resource Organization
     |
     +-------------------------+
     |                         |
 Same Organization       Different Organization
     |                         |
     v                         v
 Continue                  403 Forbidden

 #Database Relationships
 User
 |
 +---- OrgMember ---- Organization
 |
 +---- TaskAssignment ---- Task
 |
 +---- Comment
 |
 +---- RefreshToken
 |
 +---- EmailNotificationJob


Organization
 |
 +---- Project
        |
        +---- Task
               |
               +---- TaskAssignment
               |
               +---- Comment
               |
               +---- EmailNotificationJob