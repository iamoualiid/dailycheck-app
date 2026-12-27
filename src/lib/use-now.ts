"use client";

import { useMemo, useSyncExternalStore } from "react";
import { toDateKey } from "@/lib/dates";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 10_000);
  // Timers pause while the PWA is in the background, so refresh on resume.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const getMinute = () => Math.floor(Date.now() / MINUTE);
const getServerMinute = () => null;

/** Device time at minute precision. Null during prerender, where the user's clock is unknown. */
export function useNow(): Date | null {
  const minute = useSyncExternalStore<number | null>(subscribe, getMinute, getServerMinute);
  return useMemo(() => (minute === null ? null : new Date(minute * MINUTE)), [minute]);
}

/** The device's current date as YYYY-MM-DD, or null during prerender. */
export function useToday(): string | null {
  const now = useNow();
  return now && toDateKey(now);
}
