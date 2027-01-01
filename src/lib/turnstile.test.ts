import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("verifyTurnstile", () => {
  it("sends the secret and token, and passes on success", async () => {
    fetchMock.mockResolvedValue(Response.json({ success: true }));
    expect(await verifyTurnstile("token", "secret")).toBe("passed");
    const body = fetchMock.mock.calls[0][1]?.body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({ secret: "secret", response: "token" });
  });

  it.each([
    ["missing", null],
    ["empty", ""],
    ["too long", "x".repeat(2049)],
  ])("fails a %s token without calling Cloudflare", async (_case, token) => {
    expect(await verifyTurnstile(token, "secret")).toBe("failed");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["invalid-input-response", "timeout-or-duplicate"])("fails on %s", async (code) => {
    fetchMock.mockResolvedValue(Response.json({ success: false, "error-codes": [code] }));
    expect(await verifyTurnstile("token", "secret")).toBe("failed");
  });

  it("is unavailable when the secret is wrong", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ success: false, "error-codes": ["invalid-input-secret"] }),
    );
    expect(await verifyTurnstile("token", "secret")).toBe("unavailable");
  });

  it("is unavailable when Cloudflare cannot be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    expect(await verifyTurnstile("token", "secret")).toBe("unavailable");
  });
});
