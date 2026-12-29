import mongoose, { Schema } from "mongoose";
import { afterEach, expect, it, vi } from "vitest";
import { defineModel } from "@/models/define-model";

const before = new Schema({ old: String });
const after = new Schema({ old: String, added: String });

afterEach(() => {
  vi.unstubAllEnvs();
  mongoose.deleteModel("Example");
});

it("uses the changed schema after a hot reload in development", () => {
  vi.stubEnv("NODE_ENV", "development");
  defineModel("Example", before);
  expect(defineModel("Example", after).schema.path("added")).toBeDefined();
});

it("returns the registered model in production", () => {
  vi.stubEnv("NODE_ENV", "production");
  const model = defineModel("Example", before);
  expect(defineModel("Example", after)).toBe(model);
});
