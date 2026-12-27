"use client";

import { useSyncExternalStore } from "react";
import { addDays } from "@/lib/dates";
import { useToday } from "@/lib/use-now";

/** The date on which "Yesterday" was chosen. It stops applying at midnight by itself. */
let yesterdayChosenOn: string | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The day being viewed and edited, shared by every screen. */
export function useSelectedDay() {
  const today = useToday();
  const chosenOn = useSyncExternalStore(
    subscribe,
    () => yesterdayChosenOn,
    () => null,
  );
  const isYesterday = today !== null && chosenOn === today;

  function setIsYesterday(value: boolean) {
    yesterdayChosenOn = value ? today : null;
    listeners.forEach((listener) => listener());
  }

  return { date: isYesterday ? addDays(today, -1) : today, isYesterday, setIsYesterday };
}
