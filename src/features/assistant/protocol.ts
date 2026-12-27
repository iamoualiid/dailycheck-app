import type { AssistantTone } from "@/types/database";

/** What the browser and /api/assistant agree on. */

export const MAX_MESSAGE_LENGTH = 300;
export const MAX_CONTEXT_LENGTH = 4000;

export type AssistantRequest = { message: string; context: string; tone: AssistantTone };

export type AssistantFailure =
  | "signed_out"
  | "invalid"
  | "no_key"
  | "key_rejected"
  | "rate_limited"
  | "unavailable";

export type AssistantResponse = { reply: string } | { failure: AssistantFailure };
