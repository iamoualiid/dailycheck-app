import { getDayType, type DayPlan } from "@/features/day-plan/data";
import type { BuildDay } from "@/features/education/data";
import { getBuildProgress } from "@/features/education/progress";
import { getMissingDataLabel, type Remote } from "@/lib/use-remote-data";
import type { ModuleSummary } from "@/types/module-summary";

export function getBuildSummary(remote: Remote<BuildDay>, plan: Remote<DayPlan>): ModuleSummary {
  const base = { id: "build", title: "Build", href: "/build" } as const;
  const empty = { ...base, value: null, bars: [], progress: null };
  if (!remote.data || !plan.data) {
    const missing = remote.data ? plan : remote;
    return { ...empty, headline: "Project and minutes", detail: getMissingDataLabel(missing) };
  }

  const { projects, sessions } = remote.data;
  const current = projects.find((project) => project.status === "active");
  const { minutes, target, progress } = getBuildProgress(
    sessions,
    plan.data.buildMinutes[getDayType(plan.data)],
  );
  return {
    ...base,
    headline: current ? (current.next_action ?? current.name) : "Add a project",
    value: String(minutes),
    detail: `of ${target} min`,
    bars: [{ label: "Build progress", value: progress, tone: "build" }],
    progress,
  };
}
