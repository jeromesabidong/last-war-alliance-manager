"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      size: "flexible" | "compact";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ): string | undefined;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** The flexible widget is never narrower than this. */
const FLEXIBLE_MIN_WIDTH = 300;

/**
 * Cloudflare's widget. It adds the token to the surrounding form as `cf-turnstile-response`.
 * A token works once, so a change of `attempt` replaces the widget to get a new one.
 */
export function Turnstile({
  siteKey,
  attempt,
  onVerifiedChange,
  onError,
}: {
  siteKey: string;
  attempt: unknown;
  onVerifiedChange: (verified: boolean) => void;
  onError: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const api = window.turnstile;
    const element = container.current;
    if (!ready || !api || !element) return;

    const widgetId = api.render(element, {
      sitekey: siteKey,
      size: element.clientWidth < FLEXIBLE_MIN_WIDTH ? "compact" : "flexible",
      callback: () => onVerifiedChange(true),
      "expired-callback": () => onVerifiedChange(false),
      "error-callback": () => {
        onVerifiedChange(false);
        onError();
      },
    });
    return () => {
      if (widgetId) api.remove(widgetId);
      onVerifiedChange(false);
    };
  }, [ready, siteKey, attempt, onVerifiedChange, onError]);

  return (
    <>
      <Script src={SCRIPT_URL} onReady={() => setReady(true)} onError={onError} />
      {/* Keeps the button in place while the widget loads. */}
      <div ref={container} className="min-h-[65px]" />
    </>
  );
}
