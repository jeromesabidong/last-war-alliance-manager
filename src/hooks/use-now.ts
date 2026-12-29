import { startTransition, useEffect, useState } from "react";

/**
 * The current time, updated every second. Null until mounted, because the
 * prerendered page knows neither the time nor the viewer's timezone.
 */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      startTransition(() => setNow(new Date()));
      // Aim for the next full second, so the clock does not drift or skip.
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  return now;
}
