import type { ReactNode } from "react";
import { PanelBottomNav } from "@/components/panel/PanelBottomNav";
import { PanelHeader } from "@/components/panel/PanelHeader";
import { PanelSidebar } from "@/components/panel/PanelSidebar";
import type { Professional } from "@/types";

export function PanelShell({
  professional,
  sessionSlot,
  children,
}: {
  professional: Professional;
  sessionSlot?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-surface">
      <PanelSidebar professional={professional} />

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <PanelHeader professional={professional} />

        {sessionSlot && (
          <div className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 lg:px-8">
            {sessionSlot}
          </div>
        )}

        <main
          id="contenido-principal"
          className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-12"
        >
          {children}
        </main>
      </div>

      <PanelBottomNav publicSlug={professional.slug} />
    </div>
  );
}

