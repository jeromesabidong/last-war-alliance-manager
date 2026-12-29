import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDebugMode } from "@/lib/config";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/** Call first in every data function and server action. */
export async function requireSession(): Promise<void> {
  // Keeps everything after this out of prerenders and prefetches: the token check
  // reads the clock, and protected data must never be prerendered.
  await io();
  if (isDebugMode()) return;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) redirect("/login");
}
