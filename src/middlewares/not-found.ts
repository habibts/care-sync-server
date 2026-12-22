import type { RequestHandler } from "express";
import { ApiError } from "../utils/api-error.ts";

/** Runs when no route matched the address */
export const notFound: RequestHandler = (req) => {
  throw new ApiError(404, `No route for ${req.method} ${req.path}`);
};
