"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { email: string; error: string } | null;

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  if (!supabase) return { email, error: "Supabase isn't configured yet." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const isWrongLogin = error.code === "invalid_credentials";
    return { email, error: isWrongLogin ? "Wrong email or password." : error.message };
  }
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  // "local" ends this device's session only.
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/login");
}
