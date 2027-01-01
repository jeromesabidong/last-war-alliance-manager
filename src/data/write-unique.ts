import "server-only";

export const DUPLICATE_KEY = 11000;

/** Runs a write and returns false if a unique index rejects it. */
export async function writeUnique(write: () => Promise<unknown>): Promise<boolean> {
  try {
    await write();
    return true;
  } catch (error) {
    if ((error as { code?: unknown }).code === DUPLICATE_KEY) return false;
    throw error;
  }
}
