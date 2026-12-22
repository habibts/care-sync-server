import mongoose from "mongoose";
import { env } from "./env.ts";

// Without a connection, fail at once instead of making the visitor wait 10 seconds
mongoose.set("bufferCommands", false);

export async function connectDatabase() {
  if (!env.MONGODB_URI) {
    console.warn("MONGODB_URI is empty in .env, so the server is running without a database.");
    return;
  }

  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
  console.log(`MongoDB connected to "${mongoose.connection.name}"`);

  mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
  mongoose.connection.on("reconnected", () => console.log("MongoDB reconnected"));
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}
