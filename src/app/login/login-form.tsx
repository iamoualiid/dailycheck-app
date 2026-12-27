"use client";

import { useActionState } from "react";
import { signIn } from "@/app/login/actions";
import { inputClass, primaryButtonClass } from "@/components/ui-styles";

export function LoginForm() {
  const [state, action, isPending] = useActionState(signIn, null);

  return (
    <form action={action} className="grid gap-4">
      <label className="text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state?.email}
          required
          className={inputClass}
        />
      </label>
      <label className="text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </label>
      {state && (
        <p role="alert" className="text-sm font-medium text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className={primaryButtonClass}
      >
        {isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
