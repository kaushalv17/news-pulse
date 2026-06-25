import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { ApiError } from "../middleware/error";
import { listClusters, getClusterById } from "../services/clusters.service";

export const clustersRouter = Router();

clustersRouter.get("/", asyncHandler(async (_req, res) => {
  res.json(await listClusters());
}));

clustersRouter.get("/:id", asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0)
    throw new ApiError(400, "invalid cluster id");
  const cluster = await getClusterById(id);
  if (!cluster) throw new ApiError(404, "cluster not found");
  res.json(cluster);
}));