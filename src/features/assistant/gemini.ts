import "server-only";
import type { AssistantFailure, AssistantRequest } from "@/features/assistant/protocol";
import { getGeminiApiKey } from "@/lib/env";
import type { AssistantTone } from "@/types/database";

/** Free of charge on the Gemini API free tier. See https://ai.google.dev/gemini-api/docs/pricing */
const MODEL = "gemini-3.5-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 10_000;

const SYSTEM_PROMPT = `You are DailyCheck, a direct, no-excuses, brief personal assistant. Answer in 1–3 short sentences max. Give one concrete next action based on the user's real gaps today. No fluff, no emojis unless asked.
Plain text only, no Markdown. Use only the facts in the snapshot and suggest only meals and clothes it lists. You can't log or change anything: to log, the user types it themselves, such as "log tuna" or "log 45 min".`;

const TONE_PROMPTS: Record<AssistantTone, string> = {
  direct: "",
  supportive: "Be warm and encouraging instead of strict, and stay just as brief.",
  minimal: "Answer in one sentence of at most 12 words.",
};

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  error?: { message?: string };
};

function getFailure(status: number, body: GeminiResponse | null): AssistantFailure {
  if (status === 429) return "rate_limited";
  // An invalid key comes back as a 400 that mentions it.
  const isKeyProblem = status === 401 || status === 403 || /api key/i.test(body?.error?.message ?? "");
  return isKeyProblem ? "key_rejected" : "unavailable";
}

export async function askGemini({
  message,
  context,
  tone,
}: AssistantRequest): Promise<{ reply: string } | { failure: AssistantFailure }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return { failure: "no_key" };

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n${TONE_PROMPTS[tone]}`.trim() }] },
        contents: [
          { role: "user", parts: [{ text: `Snapshot of my day:\n${context}\n\nMy message: ${message}` }] },
        ],
        generationConfig: { maxOutputTokens: 400, thinkingConfig: { thinkingLevel: "minimal" } },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body: GeminiResponse | null = await response.json().catch(() => null);
    if (!response.ok) {
      // Only the status: never log the request, it carries the key and personal data.
      console.error(`Gemini request failed with status ${response.status}.`);
      return { failure: getFailure(response.status, body) };
    }

    const reply = (body?.candidates?.[0]?.content?.parts ?? [])
      .filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("")
      .trim();
    return reply ? { reply } : { failure: "unavailable" };
  } catch (error) {
    console.error(`Gemini request failed: ${error instanceof Error ? error.name : "unknown error"}.`);
    return { failure: "unavailable" };
  }
}
