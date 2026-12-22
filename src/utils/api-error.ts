/** One problem with one field of a form, e.g. { field: "email", message: "Enter a valid email" } */
export interface FieldError {
  field: string;
  message: string;
}

/**
 * An error the visitor may read. Throw it anywhere in a route:
 *   throw new ApiError(404, "Doctor not found");
 */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly errors?: FieldError[];

  constructor(statusCode: number, message: string, errors?: FieldError[]) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
