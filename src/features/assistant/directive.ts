import { getGaps, type DayState, type Gaps } from "@/features/assistant/day-state";
import { DEFAULT_PROFILE, type Profile } from "@/features/day-plan/profile";
import { describeMacros, type Macros } from "@/features/nutrition/progress";
import { minutesSinceMidnight, parseTime } from "@/lib/dates";
import type { AssistantTone } from "@/types/database";

export type Directive = { label: string; text: string };

/** The next action, and optionally the one after it. Written so that "a, then b" is a sentence. */
type Steps = readonly [string, string?];

/** How long after waking the directive still asks for the morning routine. */
const MORNING_ROUTINE_MINUTES = 120;
const BIG_PROTEIN_GAP = 30;
const BIG_CARBS_GAP = 60;

type Phase = "asleep" | "morning" | "work" | "transition" | "evening";

function getPhase(minutes: number, profile: Profile): Phase {
  if (minutes < parseTime(profile.wake_time)) return "asleep";
  if (minutes < parseTime(profile.work_start)) return "morning";
  if (minutes < parseTime(profile.work_end)) return "work";
  if (minutes < parseTime(profile.evening_start)) return "transition";
  return "evening";
}

function getPhaseLabel(phase: Phase, profile: Profile): string {
  switch (phase) {
    case "asleep":
      return `Before ${profile.wake_time}`;
    case "morning":
      return `${profile.wake_time} to ${profile.work_start}`;
    case "work":
      return `${profile.work_start} to ${profile.work_end}`;
    case "transition":
      return `${profile.work_end} to ${profile.evening_start}`;
    case "evening":
      return `After ${profile.evening_start}`;
  }
}

/** Work is Monday to Friday. */
function isWeekend(date: Date): boolean {
  return date.getDay() === 0 || date.getDay() === 6;
}

function countItems(count: number, kind: string): string {
  return `${count} ${kind} item${count === 1 ? "" : "s"}`;
}

function getWakeSteps({ dayType, project }: Gaps, { wake_time }: Profile): Steps {
  switch (dayType) {
    case "gym":
      return [`be up at ${wake_time} with the gym bag packed`];
    case "cardio":
      return [`be up at ${wake_time} with your training gear packed`];
    case "rest":
      return [`be up at ${wake_time}`, `give today's free hours to ${project?.name ?? "your project"}`];
    default:
      return [`be up at ${wake_time}`, "pick today's day type"];
  }
}

/** Open morning hygiene and a missing outfit, as one step. */
function getRoutineStep({ openHygiene, isOutfitPicked }: Gaps): string | null {
  const open = openHygiene?.filter(({ time_of_day }) => time_of_day === "morning").length ?? 0;
  const parts = [
    ...(open > 0 ? [`clear ${countItems(open, "morning hygiene")}`] : []),
    ...(isOutfitPicked === false ? ["pick your outfit"] : []),
  ];
  return parts.length > 0 ? parts.join(" and ") : null;
}

function getWorkdaySteps({ dayType, project, build }: Gaps, { work_end }: Profile): Steps {
  const work = `work until ${work_end}`;
  switch (dayType) {
    case "gym":
      return [work, "go straight to the gym"];
    case "cardio":
      return [work, "go do your cardio"];
    case "rest":
      return build?.minutesLeft === 0
        ? [work, "relax, the build target is already done"]
        : [work, `give the evening to ${project?.name ?? "your project"}`];
    default:
      return ["pick today's day type", "get back to work"];
  }
}

function getFreeDaySteps(gaps: Gaps, profile: Profile): Steps {
  const { dayType, project, build } = gaps;
  const isBuildDone = build?.minutesLeft === 0;
  const projectName = project?.name ?? "your project";
  switch (dayType) {
    case "gym":
      return isBuildDone ? ["train today"] : ["train today", `give the free hours to ${projectName}`];
    case "cardio":
      return isBuildDone ? ["do your cardio today"] : ["do your cardio today", `give the free hours to ${projectName}`];
    case "rest":
      return isBuildDone ? getOpenSteps(gaps, profile) : [`put a solid block into ${projectName}`];
    default:
      return ["pick today's day type", "get started"];
  }
}

function getTransitionSteps(gaps: Gaps, profile: Profile): Steps {
  const { dayType, project, build } = gaps;
  switch (dayType) {
    case "gym":
      return ["go train now", "log your workout"];
    case "cardio":
      return ["go do your cardio now"];
    case "rest":
      return build?.minutesLeft === 0
        ? getOpenSteps(gaps, profile)
        : ["eat and reset", `open ${project?.name ?? "your project"} by ${profile.evening_start}`];
    default:
      return ["pick today's day type", "start on it now"];
  }
}

/** The part of the food gap worth a directive, as text. */
function describeBigGap(gap: Macros): string | null {
  return describeMacros({
    protein_g: gap.protein_g >= BIG_PROTEIN_GAP ? gap.protein_g : 0,
    carbs_g: gap.carbs_g >= BIG_CARBS_GAP ? gap.carbs_g : 0,
  });
}

/** The first two open things, in the order they matter: food, build, hygiene. */
function getOpenSteps({ food, build, project, openHygiene }: Gaps, profile: Profile): Steps {
  if (!food && !build && !openHygiene) return ["eat your protein and carbs", "build something small"];

  const missingFood = food && describeBigGap(food.gap);
  const steps = [
    ...(missingFood ? [`eat ${missingFood}`] : []),
    ...(build && build.minutesLeft > 0
      ? [`put ${build.minutesLeft} minutes into ${project?.name ?? "a project"}`]
      : []),
    ...(openHygiene && openHygiene.length > 0
      ? [`check off ${countItems(openHygiene.length, "hygiene")}`]
      : []),
  ];
  const [first, second] = steps;
  return first ? [first, second] : [`wind down, today is done, and be up at ${profile.wake_time}`];
}

function getSteps(state: DayState, gaps: Gaps, phase: Phase, profile: Profile): Steps {
  const isFreeDay = isWeekend(state.now);
  if (phase === "asleep") return getWakeSteps(gaps, profile);
  if (phase === "transition") return getTransitionSteps(gaps, profile);
  if (phase === "evening") return getOpenSteps(gaps, profile);

  const daySteps: Steps = isFreeDay
    ? getFreeDaySteps(gaps, profile)
    : phase === "morning"
      ? [`start work at ${profile.work_start}`]
      : getWorkdaySteps(gaps, profile);

  const minutesAwake = minutesSinceMidnight(state.now) - parseTime(profile.wake_time);
  const routine = minutesAwake < MORNING_ROUTINE_MINUTES ? getRoutineStep(gaps) : null;
  return routine ? [routine, daySteps[0]] : daySteps;
}

function toSentence([first, second]: Steps, tone: AssistantTone): string {
  const full = second ? `${first}, then ${second}` : first;
  if (tone === "supportive") return `One step at a time: ${full}.`;
  const text = tone === "minimal" ? first : full;
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

/** The one thing to do now, from the schedule and what is still open. */
export function getDirective(state: DayState): Directive {
  const profile = state.plan?.profile ?? DEFAULT_PROFILE;
  const phase = getPhase(minutesSinceMidnight(state.now), profile);
  const steps = getSteps(state, getGaps(state), phase, profile);
  return { label: getPhaseLabel(phase, profile), text: toSentence(steps, profile.assistant_tone) };
}

export const YESTERDAY_DIRECTIVE: Directive = {
  label: "Yesterday",
  text: "Log what you missed, then get back to today.",
};

export function getGreeting(now: Date, name: string): string {
  const hour = now.getHours();
  const greeting =
    hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 18 ? "Good afternoon" : "Good evening";
  return name ? `${greeting}, ${name}` : greeting;
}
