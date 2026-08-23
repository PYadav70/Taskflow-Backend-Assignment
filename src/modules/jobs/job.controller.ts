import type { Request, Response } from "express";
import { z } from "zod";
import { getJobById } from "./job.service";

const jobIdSchema = z.object({
  id: z.string().uuid("Invalid job ID"),
});

export async function getJobController(
  req: Request,
  res: Response,
) {
  try {
    const { id } = jobIdSchema.parse(req.params);

    const job = await getJobById(id);

    return res.status(200).json({
      data: job,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: {},
        });
      }

      if (error.message === "JOB_NOT_FOUND") {
        return res.status(404).json({
          error: "Job not found",
          code: "JOB_NOT_FOUND",
          details: {},
        });
      }
    }

    console.error("Get job error:", error);

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      details: {},
    });
  }
}