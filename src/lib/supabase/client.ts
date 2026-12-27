import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/** Browser client, or null in local mode. `createBrowserClient` reuses one instance. */
export function getBrowserClient() {
  if (!supabaseEnv) return null;
  return createBrowserClient<Database>(supabaseEnv.url, supabaseEnv.anonKey);
}

/** For features that only work with Supabase. `useRemoteData` never calls them in local mode. */
export function requireBrowserClient() {
  const supabase = getBrowserClient();
  if (!supabase) throw new Error("Supabase isn't configured.");
  return supabase;
}
