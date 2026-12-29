import { existsSync } from "node:fs";

// Variables already set in the shell win over .env.local.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Add it to .env.local (see .env.example).`);
  return value;
}

const config = {
  mongodb: {
    url: requireEnv("MONGODB_URI"),
    databaseName: requireEnv("MONGODB_DB"),
    options: { serverSelectionTimeoutMS: 10_000 },
  },
  migrationsDir: "migrations",
  migrationFileExtension: ".mjs",
  changelogCollectionName: "changelog",
  // Stops two runs overlapping. The lock expires if a run crashes.
  lockCollectionName: "changelog_lock",
  lockTtl: 600,
  useFileHash: false,
  moduleSystem: "esm",
};

export default config;
