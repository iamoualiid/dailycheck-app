"use client";

import { useState } from "react";
import { DaySwitch } from "@/components/day-switch";
import { SECONDARY_ITEMS } from "@/components/nav-items";
import { NavLinks } from "@/components/nav-links";
import { RemoteFailures } from "@/components/remote-status";
import { SegmentedControl } from "@/components/segmented-control";
import { cardClass, ghostButtonClass } from "@/components/ui-styles";
import { AskBar } from "@/features/assistant/ask-bar";
import type { DayState } from "@/features/assistant/day-state";
import { getDirective, getGreeting, YESTERDAY_DIRECTIVE } from "@/features/assistant/directive";
import { DirectiveLine } from "@/features/assistant/directive-line";
import type { QuickLog } from "@/features/assistant/quick-log";
import { getExecutionScore, getScoreNote } from "@/features/dashboard/score";
import { ScoreRing } from "@/features/dashboard/score-ring";
import { SummaryCard, type QuickAction } from "@/features/dashboard/summary-card";
import { SHORT_DAY_TYPES } from "@/features/day-plan/day-types";
import { useDayPlan } from "@/features/day-plan/use-day-plan";
import { WeekPlanForm } from "@/features/day-plan/week-plan-form";
import { getBuildSummary } from "@/features/education/summary";
import { useBuild } from "@/features/education/use-build";
import { getChecklist } from "@/features/hygiene/checklist";
import { getHygieneSummary } from "@/features/hygiene/summary";
import { useHygiene } from "@/features/hygiene/use-hygiene";
import { describeMacros, getFuelProgress, suggestMeals } from "@/features/nutrition/progress";
import { getFuelSummary } from "@/features/nutrition/summary";
import { useFuel } from "@/features/nutrition/use-fuel";
import { REQUIRED_SLOTS, shuffleOutfit } from "@/features/wardrobe/outfit";
import { getWardrobeSummary } from "@/features/wardrobe/summary";
import { useWardrobe } from "@/features/wardrobe/use-wardrobe";
import { isSupabaseConfigured } from "@/lib/env";
import { useNow } from "@/lib/use-now";
import { useSelectedDay } from "@/lib/use-selected-day";

const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long" });

/** The size of the one-tap build session. */
const QUICK_BUILD_MINUTES = 15;

export function TodayView() {
  const now = useNow();
  const { date, isYesterday } = useSelectedDay();
  const plan = useDayPlan(date);
  const hygiene = useHygiene(date);
  const build = useBuild(date);
  const fuel = useFuel(date);
  const wardrobe = useWardrobe(date);
  const [isPlanning, setIsPlanning] = useState(false);

  const { dayType } = plan;
  const targets = plan.data && dayType && plan.data.nutrition[dayType];
  const fuelProgress = fuel.data && targets && getFuelProgress(fuel.data.meals, targets);

  const sources = [plan, hygiene, build, fuel, wardrobe];
  const isLoading =
    isSupabaseConfigured && sources.some(({ data, loadFailed }) => data === null && !loadFailed);

  const hygieneSummary = getHygieneSummary(hygiene);
  const buildSummary = getBuildSummary(build, plan);
  const fuelSummary = getFuelSummary(fuel, plan);
  const wardrobeSummary = getWardrobeSummary(wardrobe);
  const modules = [hygieneSummary, buildSummary, fuelSummary, wardrobeSummary];

  const state: DayState | null = now && {
    now,
    plan: plan.data,
    hygiene: hygiene.data,
    build: build.data,
    fuel: fuel.data,
    wardrobe: wardrobe.data,
  };

  function getCurrentDirective() {
    if (!state || isLoading || (!plan.data && !plan.loadFailed)) return null;
    return isYesterday ? YESTERDAY_DIRECTIVE : getDirective(state);
  }

  function saveQuickLog(log: Exclude<QuickLog, { kind: "unclear" }>): Promise<boolean> {
    switch (log.kind) {
      case "template":
        return fuel.logTemplate(log.template);
      case "meal": {
        const meal = { id: crypto.randomUUID(), template_id: null, name: log.name, ...log.macros };
        return fuel.logCustomMeal(meal, null);
      }
      case "session":
        return build.addSession({ id: crypto.randomUUID(), ...log.session });
      case "hygiene":
        return hygiene.setDone(log.item.id, true);
    }
  }

  /** Checks off the next item that is due. */
  function getHygieneAction(): QuickAction | null {
    const next = hygiene.data && getChecklist(hygiene.data).find((entry) => !entry.isDone);
    if (!next) return null;
    return {
      label: "Check off",
      description: `Check off ${next.name}`,
      onClick: () => void hygiene.setDone(next.id, true),
    };
  }

  /** Logs a short session on the current project. */
  function getBuildAction(): QuickAction | null {
    const project = build.data?.projects.find(({ status }) => status === "active");
    if (!project) return null;
    return {
      label: `+ ${QUICK_BUILD_MINUTES} min`,
      description: `Log ${QUICK_BUILD_MINUTES} minutes on ${project.name}`,
      disabled: build.isSaving,
      onClick: () =>
        void build.addSession({
          id: crypto.randomUUID(),
          project_id: project.id,
          minutes: QUICK_BUILD_MINUTES,
          outcome: null,
        }),
    };
  }

  /** Logs the saved meal that closes most of the gap. */
  function getFuelAction(): QuickAction | null {
    if (!fuel.data || !fuelProgress || !targets || !describeMacros(fuelProgress.gap)) return null;
    const [meal] = suggestMeals(fuel.data.templates, fuelProgress.gap, targets);
    return meal ? { label: `+ ${meal.name}`, description: `Log ${meal.name}`, onClick: () => void fuel.logTemplate(meal) } : null;
  }

  /** Pins a clean outfit without leaving Today. */
  function getOutfitAction(): QuickAction | null {
    if (!wardrobe.data) return null;
    const { items, outfit, previousOutfit } = wardrobe.data;
    if (REQUIRED_SLOTS.some((slot) => outfit[slot] !== null)) return null;
    const conditions = { weather: "all", occasion: "any" } as const;
    const input = { items, conditions, yesterday: previousOutfit, current: outfit };
    const isPossible = REQUIRED_SLOTS.every((slot) =>
      items.some((item) => item.clean && item.category === slot),
    );
    if (!isPossible) return null;
    return {
      label: "Pick for me",
      onClick: () => {
        const result = shuffleOutfit(input);
        if ("outfit" in result) wardrobe.wear(result.outfit);
      },
    };
  }

  const shownDate = date && new Date(`${date}T12:00:00`);

  return (
    <div data-day={dayType ?? undefined} className="grid gap-4 lg:gap-5">
      <header>
        <div className="flex min-h-11 items-center justify-between gap-2">
          <h1 className="min-w-0 text-2xl leading-tight font-bold wrap-anywhere font-stretch-semi-condensed lg:text-3xl">
            {now && plan.data && getGreeting(now, plan.data.profile.display_name)}
          </h1>
          <nav aria-label="Shortcuts" className="-mr-2.5 shrink-0 lg:hidden">
            <NavLinks items={SECONDARY_ITEMS} variant="icons" />
          </nav>
        </div>
        {!isSupabaseConfigured && (
          <p className="text-sm text-secondary">Local mode: saved in this browser only.</p>
        )}
      </header>

      <RemoteFailures sources={sources} />

      <div className="grid items-start gap-4 lg:grid-cols-5 lg:gap-5">
        <div className={`${cardClass} grid gap-5 lg:col-span-3 lg:p-6`}>
          <div className="grid gap-3">
            <div className="flex min-h-13 items-center justify-between gap-3">
              <p className="font-semibold">
                {date && shownDate && <time dateTime={date}>{dateFormat.format(shownDate)}</time>}
              </p>
              <DaySwitch />
            </div>
            <SegmentedControl
              legend="Day type"
              value={dayType}
              options={SHORT_DAY_TYPES}
              onChange={plan.selectDayType}
              disabled={!date}
            />
          </div>
          <DirectiveLine directive={getCurrentDirective()} />
          <ScoreRing
            score={isLoading ? null : getExecutionScore(modules)}
            note={isLoading ? "Loading…" : getScoreNote(modules)}
          />
          {plan.data && isSupabaseConfigured && !isPlanning && (
            <div className="-mb-2 flex items-center justify-between gap-3 border-t border-line pt-2">
              <p className="text-xs text-muted">
                {plan.data.chosenDayType ? "Day type picked by you" : "Day type from your week plan"}
              </p>
              <button type="button" onClick={() => setIsPlanning(true)} className={`${ghostButtonClass} -mr-3 shrink-0`}>
                Edit week plan
              </button>
            </div>
          )}
          {plan.data && isPlanning && (
            <div className="border-t border-line pt-4">
              <WeekPlanForm
                weekPlan={plan.data.weekPlan}
                isSaving={plan.isSaving}
                onSave={plan.saveWeekPlan}
                onClose={() => setIsPlanning(false)}
              />
            </div>
          )}
        </div>

        {state && !isYesterday && (
          <div className="lg:col-span-2">
            <AskBar state={state} isReady={!isLoading} onLog={saveQuickLog} />
          </div>
        )}
      </div>

      <section aria-label="Modules" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        <SummaryCard {...hygieneSummary} quickAction={getHygieneAction()} />
        <SummaryCard {...buildSummary} quickAction={getBuildAction()} />
        <SummaryCard {...fuelSummary} quickAction={getFuelAction()} />
        <SummaryCard {...wardrobeSummary} quickAction={getOutfitAction()} />
      </section>
    </div>
  );
}
