"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, createSessionToken } from "@/lib/session";
import { verifyTurnstile } from "@/lib/turnstile";

const digest = (s: string) => createHash("sha256").update(s).digest();

/** `error` is about the password, `checkError` about the security check. */
type LoginState = { error?: string; checkError?: string } | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return { error: "APP_PASSWORD is not configured." };
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (!turnstileSecret) return { checkError: "TURNSTILE_SECRET_KEY is not configured." };

  // Before the password, so a bot learns nothing about its guess.
  const check = await verifyTurnstile(formData.get("cf-turnstile-response"), turnstileSecret);
  if (check === "failed") return { checkError: "The security check failed. Try again." };
  if (check === "unavailable") {
    return { checkError: "The security check is unavailable. Try again in a few minutes." };
  }

  const password = String(formData.get("password") ?? "");
  if (!timingSafeEqual(digest(password), digest(expected))) {
    return { error: "Wrong password. Check with an alliance officer." };
  }

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
