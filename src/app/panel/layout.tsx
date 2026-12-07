import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";
import { SessionBar } from "@/components/auth/SessionBar";
import { PanelShell } from "@/components/panel/PanelShell";
import { requireUser } from "@/lib/auth/session";
import { getRealPanelBundle } from "@/lib/data/panel-real";

export const metadata: Metadata = {
  title: {
    default: "Panel profesional | mepresento",
    template: "%s | Panel mepresento",
  },
  description:
    "Administra tu perfil público, tus servicios y tus trabajos en mepresento.",
  robots: {
    index: false,
    follow: false,
  },
};

async function AuthenticatedPanel({ children }: { children: ReactNode }) {
  // Segunda capa de protección (la primera es src/proxy.ts).
  const user = await requireUser("/panel");
  const bundle = await getRealPanelBundle();

  return (
    <PanelShell
      professional={bundle.professional}
      sessionSlot={<SessionBar email={user.email} />}
    >
      {children}
    </PanelShell>
  );
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-surface text-sm text-slate-500">
          Cargando tu panel…
        </div>
      }
    >
      <AuthenticatedPanel>{children}</AuthenticatedPanel>
    </Suspense>
  );
}
