import { Router } from "express";
import { healthRoutes } from "../modules/health/health.routes.ts";

/** All routes under /api. Each feature adds one line here. */
export const apiRoutes = Router();

apiRoutes.use("/health", healthRoutes);
