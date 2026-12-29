import "server-only";
import mongoose from "mongoose";

// Kept on globalThis so hot reloads and warm serverless calls reuse one connection.
const cache = globalThis as typeof globalThis & { mongooseConnection?: Promise<typeof mongoose> };

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export async function connectDb(): Promise<void> {
  cache.mongooseConnection ??= mongoose.connect(requireEnv("MONGODB_URI"), {
    dbName: requireEnv("MONGODB_DB"),
    // Migrations own collections and indexes.
    autoCreate: false,
    autoIndex: false,
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5_000,
  });
  try {
    await cache.mongooseConnection;
  } catch (error) {
    // Let the next request try again.
    cache.mongooseConnection = undefined;
    throw error;
  }
}
