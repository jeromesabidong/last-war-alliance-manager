"use client";

import { LogIn } from "lucide-react";
import { useActionState, useCallback, useState } from "react";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "./actions";
import { Turnstile } from "./turnstile";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [verified, setVerified] = useState(false);
  const [widgetFailed, setWidgetFailed] = useState(false);

  const handleVerifiedChange = useCallback((next: boolean) => {
    setVerified(next);
    if (next) setWidgetFailed(false);
  }, []);
  const handleWidgetError = useCallback(() => setWidgetFailed(true), []);

  let checkError = state?.checkError;
  if (!SITE_KEY) checkError = "NEXT_PUBLIC_TURNSTILE_SITE_KEY is not configured.";
  else if (widgetFailed) {
    checkError = "The security check did not load. Turn off any ad blocker and reload the page.";
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          name="password"
          autoComplete="current-password"
          autoFocus
          required
          aria-invalid={state?.error ? true : undefined}
          aria-describedby={state?.error ? "password-error" : undefined}
        />
        <FieldError id="password-error" message={state?.error} />
      </div>
      <div className="flex flex-col gap-2">
        {SITE_KEY && (
          <Turnstile
            siteKey={SITE_KEY}
            attempt={state}
            onVerifiedChange={handleVerifiedChange}
            onError={handleWidgetError}
          />
        )}
        <FieldError id="check-error" message={checkError} />
      </div>
      <Button type="submit" disabled={pending || !verified}>
        <LogIn data-icon="inline-start" aria-hidden />
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
