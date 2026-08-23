import { beforeAll, afterAll } from "vitest";
import { execSync } from "node:child_process";

beforeAll(() => {
  process.env.NODE_ENV = "test";

  process.env.DATABASE_URL =
    "postgresql://taskflow:taskflow@localhost:5433/taskflow_test";

  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: process.env,
  });
});

afterAll(() => {
  // Test database connection cleanup is handled by the test Prisma client.
});