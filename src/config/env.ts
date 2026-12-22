import { existsSync } from "node:fs";
import { z } from "zod";

// On your computer the settings come from .env; on the hosting site they are already set.
if (existsSync(".env")) process.loadEnvFile(".env");

/** A line like "MONGODB_URI=" with nothing after it counts as missing. */
const emptyAsMissing = (value: unknown) => (value === "" ? undefined : value);

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.preprocess(emptyAsMissing, z.coerce.number().int().min(1).max(65535).default(4000)),
    CLIENT_URL: z.preprocess(
      emptyAsMissing,
      z
        .string()
        // A browser never sends the last "/", so an address that has one would not match
        .transform((value) => value.split(",").map((url) => url.trim().replace(/\/+$/, "")))
        .pipe(
          z.array(
            z.url({ protocol: /^https?$/, error: "must be a full address, like http://localhost:3000" }),
          ),
        )
        .optional(),
    ),
    MONGODB_URI: z.preprocess(
      emptyAsMissing,
      z
        .string()
        .regex(/^mongodb(\+srv)?:\/\//, "must start with mongodb:// or mongodb+srv://")
        .refine((uri) => !/[<>]/.test(uri), "still has a <placeholder> in it, put your own value there")
        .optional(),
    ),
  })
  .superRefine((values, context) => {
    if (values.NODE_ENV !== "production") return;
    for (const name of ["CLIENT_URL", "MONGODB_URI"] as const) {
      if (!values[name]) context.addIssue({ code: "custom", path: [name], message: "is required in production" });
    }
  })
  .transform((values) => ({ ...values, CLIENT_URL: values.CLIENT_URL ?? ["http://localhost:3000"] }));

const result = schema.safeParse(process.env);

if (!result.success) {
  // Only names and reasons are printed, never the values, because they can hold passwords
  console.error("The server can't start. Check these settings in .env:");
  for (const issue of result.error.issues) {
    console.error(`  ${String(issue.path[0])} ${issue.message}`);
  }
  process.exit(1);
}

export const env = result.data;
