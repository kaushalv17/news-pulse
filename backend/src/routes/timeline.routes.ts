import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { getTimeline } from "../services/timeline.service";

export const timelineRouter = Router();

timelineRouter.get("/", asyncHandler(async (_req, res) => {
  res.json(await getTimeline());
}));