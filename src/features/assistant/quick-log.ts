import { getGaps, type DayState } from "@/features/assistant/day-state";
import type { LoggedSession } from "@/features/education/data";
import type { ChecklistEntry } from "@/features/hygiene/checklist";
import type { Template } from "@/features/nutrition/data";
import type { Macros } from "@/features/nutrition/progress";

export type QuickLog =
  | { kind: "template"; template: Template }
  | { kind: "meal"; name: string; macros: Macros }
  | { kind: "session"; session: Omit<LoggedSession, "id">; projectName: string | null }
  | { kind: "hygiene"; item: ChecklistEntry }
  /** Clearly meant as a log, but it can't be carried out as typed. */
  | { kind: "unclear"; hint: string };

const COMMAND = /^(log|ate|had|did|done|finished|built)\s+(.+)$/i;
const DURATION = /^(\d+(?:\.\d+)?)\s*(m|mins?|minutes?|h|hrs?|hours?)\b\s*(?:of|on|for)?\s*(.*)$/i;
const PROTEIN = /\b(\d{1,3})\s*g?\s*(?:of\s+)?p(?:rotein)?\b/i;
const CARBS = /\b(\d{1,3})\s*g?\s*(?:of\s+)?c(?:arbs?)?\b/i;
const FILLER = new Set(["a", "an", "the", "my", "some", "and"]);

const EXAMPLES = 'Try "log tuna", "log 45 min" or "log soup 20p 45c".';

const getWords = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Rows whose name contains every word. An exact name wins over partial matches. */
function findByName<T extends { name: string }>(rows: readonly T[], query: string): T[] {
  const words = getWords(query).filter((word) => !FILLER.has(word));
  if (words.length === 0) return [];
  const exact = rows.filter(({ name }) => getWords(name).join(" ") === words.join(" "));
  if (exact.length > 0) return exact;
  return rows.filter(({ name }) => {
    const nameWords = getWords(name);
    return words.every((word) => nameWords.some((nameWord) => nameWord.startsWith(word)));
  });
}

function parseSession(text: string, state: DayState): QuickLog | null {
  const match = DURATION.exec(text);
  if (!match || !state.build) return null;
  const isHours = match[2].toLowerCase().startsWith("h");
  const minutes = Math.round(Number(match[1]) * (isHours ? 60 : 1));
  if (minutes < 1 || minutes > 1440) {
    return { kind: "unclear", hint: "A session is between 1 minute and 24 hours." };
  }

  const note = match[3].trim();
  const active = state.build.projects.filter(({ status }) => status === "active");
  const named = note ? findByName(active, note) : [];
  const project = named.length === 1 ? named[0] : getGaps(state).project;
  return {
    kind: "session",
    session: {
      project_id: project?.id ?? null,
      minutes,
      outcome: named.length === 1 ? null : note || null,
    },
    projectName: project?.name ?? null,
  };
}

function parseMacros(text: string): QuickLog | null {
  const protein = PROTEIN.exec(text);
  const carbs = CARBS.exec(text);
  if (!protein && !carbs) return null;
  const name = text
    .replace(PROTEIN, " ")
    .replace(CARBS, " ")
    .replace(/[,:+]|\b(?:and|with)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    kind: "meal",
    name: name ? `${name[0].toUpperCase()}${name.slice(1)}` : "Custom meal",
    macros: { protein_g: Number(protein?.[1] ?? 0), carbs_g: Number(carbs?.[1] ?? 0) },
  };
}

/** Reads "log ..." messages without the model. Null when the message is a question instead. */
export function parseQuickLog(message: string, state: DayState): QuickLog | null {
  const match = COMMAND.exec(message.trim());
  if (!match || message.includes("?")) return null;
  const [, verb, text] = match;

  const direct = parseSession(text, state) ?? parseMacros(text);
  if (direct) return direct;

  const templates = findByName(state.fuel?.templates ?? [], text);
  const items = findByName(getGaps(state).openHygiene ?? [], text);
  const names = [...templates, ...items].map(({ name }) => name);
  if (names.length > 1) return { kind: "unclear", hint: `Which one: ${names.slice(0, 3).join(" or ")}?` };
  if (templates.length === 1) return { kind: "template", template: templates[0] };
  if (items.length === 1) return { kind: "hygiene", item: items[0] };

  // "log" is always a command. The other verbs also start ordinary sentences.
  return verb.toLowerCase() === "log"
    ? { kind: "unclear", hint: `Nothing open or saved matches "${text}". ${EXAMPLES}` }
    : null;
}
