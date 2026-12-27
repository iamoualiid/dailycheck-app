import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/app/login/login-form";
import { primaryButtonClass } from "@/components/ui-styles";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="mb-6 text-3xl font-bold font-stretch-semi-condensed">DailyCheck</h1>
      {isSupabaseConfigured ? (
        <LoginForm />
      ) : (
        <>
          <p className="text-secondary">
            Supabase isn&apos;t configured, so there is nothing to sign in to. Add your keys to
            .env.local, or continue in local mode.
          </p>
          <Link
            href="/"
            className={`${primaryButtonClass} mt-6 w-full`}
          >
            Open Today
          </Link>
        </>
      )}
    </main>
  );
}
