import { LogOut } from "lucide-react";
import { signOutAction } from "@/lib/actions/auth";

/** Franja con la cuenta real conectada y el botón para cerrar sesión. */
export function SessionBar({ email }: { email: string | null }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600">
      <p className="min-w-0 truncate">
        Sesión iniciada como{" "}
        <span translate="no" className="font-semibold text-brand-950">
          {email ?? "tu cuenta"}
        </span>
      </p>
      <form action={signOutAction}>
        <button
          id="session-signout"
          type="submit"
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg px-3 font-medium text-brand-700 transition-colors hover:bg-brand-50 hover:text-brand-900 motion-reduce:transition-none"
        >
          <LogOut size={16} aria-hidden="true" />
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}
