import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { ApiError } from "../middleware/error";
import { triggerIngest, getIngestStatus } from "../services/ingest.service";

export const ingestRouter = Router();

ingestRouter.post("/trigger", asyncHandler(async (_req, res) => {
  res.status(202).json(await triggerIngest());
}));

ingestRouter.get("/status/:jobId", asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  if (!jobId) throw new ApiError(400, "jobId required");
  const status = await getIngestStatus(jobId);
  if (!status) throw new ApiError(404, "job not found");
  res.json(status);
}));