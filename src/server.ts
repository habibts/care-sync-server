import { app } from "./app.ts";
import { connectDatabase, disconnectDatabase } from "./config/database.ts";
import { env } from "./config/env.ts";

try {
  await connectDatabase();
} catch (error) {
  console.error("Could not connect to MongoDB:", error instanceof Error ? error.message : error);
  console.error("Check MONGODB_URI in .env, and that Atlas > Network Access allows your IP address.");
  process.exit(1);
}

const server = app.listen(env.PORT, (error) => {
  if (error) {
    console.error(`Could not start on port ${env.PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`CareSync API is running at http://localhost:${env.PORT}/api/health`);
});

/** Finishes the requests in progress before the server stops, e.g. during a new deployment */
function shutDown() {
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.once("SIGTERM", shutDown);
process.once("SIGINT", shutDown);
