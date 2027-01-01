import "server-only";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;

export type TurnstileResult = "passed" | "failed" | "unavailable";

/** Checks a widget token with Cloudflare. Each token works once and expires after 5 minutes. */
export async function verifyTurnstile(token: unknown, secret: string): Promise<TurnstileResult> {
  if (typeof token !== "string" || !token || token.length > MAX_TOKEN_LENGTH) return "failed";

  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    const result: { success?: boolean; "error-codes"?: string[] } = await response.json();
    if (result.success === true) return "passed";

    const codes = result["error-codes"] ?? [];
    // Anything but a bad token is a problem on our side or Cloudflare's, so leave a trace.
    if (codes.some((code) => code === "invalid-input-response" || code === "timeout-or-duplicate")) {
      return "failed";
    }
    console.error("Turnstile verification error:", response.status, codes);
  } catch (error) {
    console.error("Turnstile verification error:", error);
  }
  return "unavailable";
}
