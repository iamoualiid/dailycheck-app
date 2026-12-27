import { askGemini } from "@/features/assistant/gemini";
import {
  MAX_CONTEXT_LENGTH,
  MAX_MESSAGE_LENGTH,
  type AssistantFailure,
  type AssistantRequest,
  type AssistantResponse,
} from "@/features/assistant/protocol";
import { createClient } from "@/lib/supabase/server";

const STATUS: Record<AssistantFailure, number> = {
  signed_out: 401,
  invalid: 400,
  no_key: 503,
  key_rejected: 502,
  rate_limited: 429,
  unavailable: 502,
};

const respond = (body: AssistantResponse) =>
  Response.json(body, { status: "failure" in body ? STATUS[body.failure] : 200 });

function parseRequest(body: unknown): AssistantRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const { message, context, tone } = body as Record<string, unknown>;
  if (typeof message !== "string" || typeof context !== "string") return null;
  if (!message.trim() || message.length > MAX_MESSAGE_LENGTH) return null;
  if (context.length > MAX_CONTEXT_LENGTH) return null;
  if (tone !== "direct" && tone !== "supportive" && tone !== "minimal") return null;
  return { message: message.trim(), context, tone };
}

/** The proxy lets API routes through, so this check is what protects the Gemini quota. */
async function isSignedIn(): Promise<boolean> {
  const supabase = await createClient();
  if (!supabase) return false;
  const { data } = await supabase.auth.getClaims();
  return Boolean(data?.claims);
}

export async function POST(request: Request) {
  if (!(await isSignedIn())) return respond({ failure: "signed_out" });

  const input = parseRequest(await request.json().catch(() => null));
  if (!input) return respond({ failure: "invalid" });

  return respond(await askGemini(input));
}
