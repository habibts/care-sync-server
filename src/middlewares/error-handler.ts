import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { ApiError } from "../utils/api-error.ts";

/** Turns known errors into an ApiError. Returns undefined for anything unexpected. */
function toApiError(error: unknown): ApiError | undefined {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    return new ApiError(
      400,
      "Please check the information you sent.",
      error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    );
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return new ApiError(
      400,
      "Please check the information you sent.",
      Object.values(error.errors).map(({ path, message }) => ({ field: path, message })),
    );
  }

  // For example an id in the address that isn't a MongoDB id
  if (error instanceof mongoose.Error.CastError) {
    return new ApiError(400, `Invalid value for "${error.path}".`);
  }

  // A unique index refused a second copy
  if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
    return new ApiError(409, "This already exists.");
  }

  // Errors from express.json(), such as broken JSON or a body that is too large
  if (error instanceof Error && "status" in error && "type" in error) {
    if (error.type === "entity.parse.failed") return new ApiError(400, "The request isn't valid JSON.");
    if (error.type === "entity.too.large") return new ApiError(413, "The request is too large.");
  }
}

/** Every error ends up here and gets the same shape: { success: false, message, errors? } */
// Express recognizes an error handler by its four parameters, so `_next` has to stay
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = toApiError(error);

  // Unexpected errors go to the server's log. The visitor doesn't see the details.
  if (!known) console.error(error);

  res.status(known?.statusCode ?? 500).json({
    success: false,
    message: known?.message ?? "Something went wrong on our side. Please try again.",
    errors: known?.errors,
  });
};
