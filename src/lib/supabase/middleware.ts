import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

const LOGIN_PATH = "/login";
/** API routes check the session themselves and answer 401. A redirect to a page would hide that. */
const API_PREFIX = "/api/";

/** Refreshes the Supabase session and keeps signed-out visitors on /login. */
export async function updateSession(request: NextRequest) {
  if (!supabaseEnv) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  let cacheHeaders: Record<string, string> = {};

  const supabase = createServerClient<Database>(supabaseEnv.url, supabaseEnv.anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // Responses that carry session cookies must never be cached.
        cacheHeaders = { ...cacheHeaders, ...headers };
      },
    },
  });

  // Verifies the token and refreshes it if needed. Must run before the response is returned.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const isLoginPage = request.nextUrl.pathname === LOGIN_PATH;

  if (isSignedIn === isLoginPage && !request.nextUrl.pathname.startsWith(API_PREFIX)) {
    const target = new URL(isSignedIn ? "/" : LOGIN_PATH, request.url);
    const redirect = NextResponse.redirect(target);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    response = redirect;
  }

  for (const [key, value] of Object.entries(cacheHeaders)) response.headers.set(key, value);
  return response;
}
