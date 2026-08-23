# TaskFlow Backend

A production-oriented multi-tenant task management backend built with **Node.js, Express, TypeScript, PostgreSQL, Prisma, Redis, and BullMQ**.

TaskFlow provides authentication, organization-based multi-tenancy, project and task management, role-based access control, task assignments, background email notification jobs, pagination, validation, and automated testing.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [Authentication & Authorization](#authentication--authorization)
- [Multi-Tenant Isolation](#multi-tenant-isolation)
- [Background Jobs](#background-jobs)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Docker Setup](#docker-setup)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Running Tests](#running-tests)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Health Check](#health-check)
- [Architecture Document](#architecture-document)
- [Demo](#demo)
- [Troubleshooting](#troubleshooting)

---

# Overview

TaskFlow is a backend API for managing tasks in a multi-tenant environment.

The system is organized around:

```text
User
  │
  ▼
Organization Membership
  │
  ▼
Organization
  │
  ▼
Project
  │
  ▼
Task
  │
  ├── Assignments
  ├── Comments
  └── Notification Jobs