import { signOut } from "@/app/login/actions";
import { ghostButtonClass } from "@/components/ui-styles";
import { isSupabaseConfigured } from "@/lib/env";

/** Renders nothing in local mode, where there is no session to end. */
export function SignOutButton() {
  if (!isSupabaseConfigured) return null;
  return (
    <form action={signOut}>
      <button type="submit" className={ghostButtonClass}>
        Sign out
      </button>
    </form>
  );
}
