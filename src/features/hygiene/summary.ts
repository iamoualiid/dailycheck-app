import { countDone, getChecklist, type HygieneDay } from "@/features/hygiene/checklist";
import { getMissingDataLabel, type Remote } from "@/lib/use-remote-data";
import type { ModuleSummary } from "@/types/module-summary";

export function getHygieneSummary(remote: Remote<HygieneDay>): ModuleSummary {
  const base = { id: "hygiene", title: "Hygiene", href: "/hygiene" } as const;
  const empty = { ...base, value: null, bars: [], progress: null };
  if (!remote.data) {
    return { ...empty, headline: "Daily checklist", detail: getMissingDataLabel(remote) };
  }

  const entries = getChecklist(remote.data);
  if (entries.length === 0) {
    return { ...empty, headline: "Nothing due", detail: "No items" };
  }

  const done = countDone(entries);
  const next = entries.find((entry) => !entry.isDone);
  return {
    ...base,
    headline: next ? `Next: ${next.name}` : "All done",
    value: String(done),
    detail: `of ${entries.length} done`,
    bars: [{ label: "Hygiene progress", value: done / entries.length, tone: "hygiene" }],
    progress: done / entries.length,
  };
}
