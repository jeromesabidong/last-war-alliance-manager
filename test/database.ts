import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";
import { MongoClient } from "mongodb";
import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll } from "vitest";
import { connectDb } from "@/lib/db";

const run = promisify(execFile);

// Never falls back to MONGODB_URI, so tests cannot reach a real database by accident.
const uri = process.env.TEST_MONGODB_URI ?? "mongodb://localhost:27017/?directConnection=true";

/**
 * Gives a test file its own database, built by the real migrations.
 * Collections are emptied after each test and the database is dropped at the end.
 */
export function setupTestDatabase() {
  const name = `test_${randomUUID()}`;
  let ready = false;

  beforeAll(async () => {
    await assertMongoIsRunning();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB = name;
    await run(process.execPath, [
      "node_modules/migrate-mongo/bin/migrate-mongo.js",
      "up",
      "-f",
      "migrate-mongo-config.mjs",
    ]);
    await connectDb();
    ready = true;
  });

  afterEach(async () => {
    if (!ready) return;
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
  });

  afterAll(async () => {
    if (ready) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
}

async function assertMongoIsRunning() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2_000 });
  try {
    await client.connect();
  } catch (cause) {
    throw new Error("MongoDB is not running. Start it with: npm run db:up", { cause });
  } finally {
    await client.close();
  }
}
