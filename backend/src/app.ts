import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { clustersRouter } from "./routes/clusters.routes";
import { timelineRouter } from "./routes/timeline.routes";
import { ingestRouter } from "./routes/ingest.routes";
import { errorHandler } from "./middleware/error";

export function createApp() {
  const app = express();
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/clusters", clustersRouter);
  app.use("/timeline", timelineRouter);
  app.use("/ingest", ingestRouter);

  app.use((_req, res) => res.status(404).json({ error: "not found" }));
  app.use(errorHandler);
  return app;
}