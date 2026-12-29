"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, createSessionToken } from "@/lib/session";

const digest = (s: string) => createHash("sha256").update(s).digest();

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return { error: "APP_PASSWORD is not configured." };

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
