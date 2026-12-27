"use client";

import { SegmentedControl } from "@/components/segmented-control";
import { useSelectedDay } from "@/lib/use-selected-day";

const DAYS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
] as const;

export function DaySwitch() {
  const { isYesterday, setIsYesterday } = useSelectedDay();
  return (
    <SegmentedControl
      legend="Day"
      value={isYesterday ? "yesterday" : "today"}
      options={DAYS}
      onChange={(day) => setIsYesterday(day === "yesterday")}
      isCompact
    />
  );
}
