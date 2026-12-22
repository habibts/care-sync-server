import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.ts";
import { errorHandler } from "./middlewares/error-handler.ts";
import { notFound } from "./middlewares/not-found.ts";
import { apiRoutes } from "./routes/index.ts";

export const app = express();

// The order matters: every request passes through these from top to bottom
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);
