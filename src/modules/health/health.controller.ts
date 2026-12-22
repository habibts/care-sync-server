import type { RequestHandler } from "express";
import { isDatabaseConnected } from "../../config/database.ts";
import { sendResponse } from "../../utils/send-response.ts";

/** GET /api/health: shows that the server runs and whether it reaches the database */
export const getHealth: RequestHandler = (_req, res) => {
  sendResponse(res, {
    message: "CareSync API is running",
    data: {
      database: isDatabaseConnected() ? "connected" : "not connected",
      uptimeSeconds: Math.round(process.uptime()),
    },
  });
};
