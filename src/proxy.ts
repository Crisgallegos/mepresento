import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Convención de Next.js 16 (antes "middleware"). */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
