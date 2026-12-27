export type SupabaseEnv = { url: string; anonKey: string };

/**
 * Returns null when nothing is configured (the app then runs in local mode).
 * Throws when the config is partial or malformed, so a typo never looks like local mode.
 */
function readSupabaseEnv(): SupabaseEnv | null {
  // Next.js inlines NEXT_PUBLIC_ values only when they are referenced literally.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url && !anonKey) return null;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing. See .env.example.");
  if (!anonKey) throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing. See .env.example.");
  if (!URL.canParse(url)) throw new Error(`NEXT_PUBLIC_SUPABASE_URL is not a valid URL: "${url}"`);

  return { url, anonKey };
}

export const supabaseEnv = readSupabaseEnv();

export const isSupabaseConfigured = supabaseEnv !== null;

/** Server-only. Null when it isn't set: the assistant then answers from local rules. */
export function getGeminiApiKey(): string | null {
  if (typeof window !== "undefined") {
    throw new Error("GEMINI_API_KEY must only be read on the server.");
  }
  return process.env.GEMINI_API_KEY?.trim() || null;
}
