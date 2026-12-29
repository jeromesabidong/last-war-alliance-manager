import "server-only";
import mongoose, { type Model, type Schema } from "mongoose";

/**
 * Registers a model, or returns the one already registered under this name.
 *
 * In development it replaces the registered one instead. After a hot reload Mongoose would
 * otherwise keep the old schema and silently leave new fields out of every save.
 */
export function defineModel<Doc>(name: string, schema: Schema): Model<Doc> {
  if (process.env.NODE_ENV === "development" && mongoose.models[name]) mongoose.deleteModel(name);
  return (mongoose.models[name] as Model<Doc> | undefined) ?? mongoose.model<Doc>(name, schema as never);
}
