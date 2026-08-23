import { PrismaClient, Role, Status, Priority, } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
    adapter,
});
async function main() {
    console.log("Starting database seed...");
    // Clear existing seed data in dependency order.
    await prisma.comment.deleteMany();
    await prisma.taskAssignment.deleteMany();
    await prisma.task.deleteMany();
    await prisma.project.deleteMany();
    await prisma.orgMember.deleteMany();
    await prisma.user.deleteMany();
    await prisma.organization.deleteMany();
    // bcrypt cost factor = 12, matching the assignment requirement.
    const passwordHash = await bcrypt.hash("Password@123", 12);
    // Organizations
    const taskflowOrg = await prisma.organization.create({
        data: {
            name: "TaskFlow Technologies",
        },
    });
    const acmeOrg = await prisma.organization.create({
        data: {
            name: "Acme Solutions",
        },
    });
    // --------------------------------------------------
    // Users
    // --------------------------------------------------
    const admin = await prisma.user.create({
        data: {
            name: "Pappu Admin",
            email: "admin@taskflow.local",
            passwordHash,
        },
    });
    const rahul = await prisma.user.create({
        data: {
            name: "Rahul Sharma",
            email: "rahul@taskflow.local",
            passwordHash,
        },
    });
    const priya = await prisma.user.create({
        data: {
            name: "Priya Singh",
            email: "priya@taskflow.local",
            passwordHash,
        },
    });
    const amit = await prisma.user.create({
        data: {
            name: "Amit Kumar",
            email: "amit@acme.local",
            passwordHash,
        },
    });
    const neha = await prisma.user.create({
        data: {
            name: "Neha Verma",
            email: "neha@acme.local",
            passwordHash,
        },
    });
    // --------------------------------------------------
    // Organization memberships
    // --------------------------------------------------
    await prisma.orgMember.createMany({
        data: [
            {
                organizationId: taskflowOrg.id,
                userId: admin.id,
                role: Role.org_admin,
            },
            {
                organizationId: taskflowOrg.id,
                userId: rahul.id,
                role: Role.member,
            },
            {
                organizationId: taskflowOrg.id,
                userId: priya.id,
                role: Role.member,
            },
            {
                organizationId: acmeOrg.id,
                userId: amit.id,
                role: Role.org_admin,
            },
            {
                organizationId: acmeOrg.id,
                userId: neha.id,
                role: Role.member,
            },
        ],
    });
    // --------------------------------------------------
    // Projects
    // --------------------------------------------------
    const backendProject = await prisma.project.create({
        data: {
            organizationId: taskflowOrg.id,
            name: "TaskFlow Backend",
            description: "Backend development for TaskFlow.",
        },
    });
    const mobileProject = await prisma.project.create({
        data: {
            organizationId: taskflowOrg.id,
            name: "Mobile Application",
            description: "TaskFlow mobile application.",
        },
    });
    const marketingProject = await prisma.project.create({
        data: {
            organizationId: acmeOrg.id,
            name: "Marketing Platform",
            description: "Marketing platform development.",
        },
    });
    // --------------------------------------------------
    // Tasks
    // --------------------------------------------------
    const task1 = await prisma.task.create({
        data: {
            projectId: backendProject.id,
            title: "Design database schema",
            description: "Design the PostgreSQL database schema.",
            status: Status.done,
            priority: Priority.high,
            dueDate: new Date("2026-08-25"),
        },
    });
    const task2 = await prisma.task.create({
        data: {
            projectId: backendProject.id,
            title: "Implement authentication",
            description: "Implement JWT authentication.",
            status: Status.in_progress,
            priority: Priority.urgent,
            dueDate: new Date("2026-08-27"),
        },
    });
    const task3 = await prisma.task.create({
        data: {
            projectId: backendProject.id,
            title: "Create project APIs",
            description: "Implement project CRUD endpoints.",
            status: Status.todo,
            priority: Priority.high,
            dueDate: new Date("2026-08-29"),
        },
    });
    const task4 = await prisma.task.create({
        data: {
            projectId: backendProject.id,
            title: "Create task APIs",
            description: "Implement task CRUD endpoints.",
            status: Status.in_progress,
            priority: Priority.high,
            dueDate: new Date("2026-09-01"),
        },
    });
    const task5 = await prisma.task.create({
        data: {
            projectId: mobileProject.id,
            title: "Create mobile wireframes",
            description: "Prepare application wireframes.",
            status: Status.review,
            priority: Priority.medium,
            dueDate: new Date("2026-09-03"),
        },
    });
    const task6 = await prisma.task.create({
        data: {
            projectId: mobileProject.id,
            title: "Implement login screen",
            description: "Create mobile login screen.",
            status: Status.todo,
            priority: Priority.high,
            dueDate: new Date("2026-09-05"),
        },
    });
    const task7 = await prisma.task.create({
        data: {
            projectId: mobileProject.id,
            title: "Implement dashboard",
            description: "Build the mobile dashboard.",
            status: Status.in_progress,
            priority: Priority.medium,
            dueDate: new Date("2026-09-08"),
        },
    });
    const task8 = await prisma.task.create({
        data: {
            projectId: marketingProject.id,
            title: "Marketing research",
            description: "Research target customers.",
            status: Status.done,
            priority: Priority.medium,
            dueDate: new Date("2026-08-28"),
        },
    });
    const task9 = await prisma.task.create({
        data: {
            projectId: marketingProject.id,
            title: "Create landing page",
            description: "Create marketing landing page.",
            status: Status.in_progress,
            priority: Priority.high,
            dueDate: new Date("2026-09-02"),
        },
    });
    const task10 = await prisma.task.create({
        data: {
            projectId: marketingProject.id,
            title: "Prepare campaign",
            description: "Prepare initial marketing campaign.",
            status: Status.todo,
            priority: Priority.urgent,
            dueDate: new Date("2026-09-06"),
        },
    });
    const task11 = await prisma.task.create({
        data: {
            projectId: marketingProject.id,
            title: "Review analytics",
            description: "Review campaign analytics.",
            status: Status.review,
            priority: Priority.low,
            dueDate: new Date("2026-09-10"),
        },
    });
    // --------------------------------------------------
    // Task assignments
    // --------------------------------------------------
    await prisma.taskAssignment.createMany({
        data: [
            { taskId: task1.id, userId: admin.id },
            { taskId: task2.id, userId: rahul.id },
            { taskId: task3.id, userId: priya.id },
            { taskId: task4.id, userId: rahul.id },
            { taskId: task5.id, userId: priya.id },
            { taskId: task6.id, userId: rahul.id },
            { taskId: task7.id, userId: priya.id },
            { taskId: task8.id, userId: amit.id },
            { taskId: task9.id, userId: neha.id },
            { taskId: task10.id, userId: amit.id },
            { taskId: task11.id, userId: neha.id },
        ],
    });
    // --------------------------------------------------
    // Comments
    // --------------------------------------------------
    await prisma.comment.createMany({
        data: [
            {
                taskId: task1.id,
                authorId: admin.id,
                content: "Database schema has been completed.",
            },
            {
                taskId: task2.id,
                authorId: rahul.id,
                content: "JWT implementation is in progress.",
            },
            {
                taskId: task3.id,
                authorId: priya.id,
                content: "Project API requirements reviewed.",
            },
            {
                taskId: task5.id,
                authorId: priya.id,
                content: "Wireframes are ready for review.",
            },
            {
                taskId: task8.id,
                authorId: amit.id,
                content: "Research report has been completed.",
            },
            {
                taskId: task9.id,
                authorId: neha.id,
                content: "Landing page implementation is underway.",
            },
        ],
    });
    console.log("Seed completed successfully!");
    console.log("Organizations: 2");
    console.log("Users: 5");
    console.log("Projects: 3");
    console.log("Tasks: 11");
    console.log("Assignments: 11");
    console.log("Comments: 6");
}
main()
    .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
});
