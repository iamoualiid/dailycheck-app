import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // The manifest and icons stay public: browsers fetch them without cookies.
  matcher: ["/((?!_next/static|_next/image|manifest\\.json$|icons/|icon\\.svg$).*)"],
};
