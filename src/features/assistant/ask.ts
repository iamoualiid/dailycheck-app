import type { DayState } from "@/features/assistant/day-state";
import { getLocalAnswer } from "@/features/assistant/local-answer";
import type { AssistantFailure, AssistantResponse } from "@/features/assistant/protocol";
import { buildSnapshot } from "@/features/assistant/snapshot";
import { DEFAULT_PROFILE } from "@/features/day-plan/profile";
import { isSupabaseConfigured } from "@/lib/env";

export type Answer = { text: string; note: string | null };

const NOTES: Record<AssistantFailure, string> = {
  signed_out: "Answered by your local rules. Sign in again to use Gemini.",
  invalid: "Answered by your local rules.",
  no_key: "Answered by your local rules. Gemini isn't connected yet.",
  key_rejected: "Answered by your local rules. Google refused the Gemini key.",
  rate_limited: "Answered by your local rules. Gemini's free limit is used up for now.",
  unavailable: "Answered by your local rules. Gemini didn't respond.",
};

// Longer than the server's own limit, so its answer always arrives first.
const TIMEOUT_MS = 15_000;

async function request(message: string, state: DayState): Promise<AssistantResponse> {
  if (!isSupabaseConfigured) return { failure: "no_key" };
  try {
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        context: buildSnapshot(state),
        tone: (state.plan?.profile ?? DEFAULT_PROFILE).assistant_tone,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = (await response.json()) as Partial<{ reply: string; failure: AssistantFailure }>;
    if (body.reply) return { reply: body.reply };
    return { failure: body.failure ?? "unavailable" };
  } catch {
    return { failure: "unavailable" };
  }
}

/** Asks Gemini, and falls back to the app's own rules. Never throws. */
export async function ask(message: string, state: DayState): Promise<Answer> {
  const response = await request(message, state);
  if ("reply" in response) return { text: response.reply, note: "Answered by Gemini." };
  return { text: getLocalAnswer(message, state), note: NOTES[response.failure] };
}
