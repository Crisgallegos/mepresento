import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import type { Professional } from "@/types";

export function PanelHeader({
  professional,
}: {
  professional: Professional;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label="Volver al inicio de mepresento"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white lg:hidden"
          >
            m
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-brand-950 sm:text-base">
              {professional.fullName}
            </p>
            <p className="truncate text-xs text-slate-500 sm:text-sm">
              Panel profesional
            </p>
          </div>
        </div>

        <ButtonLink
          href={`/p/${professional.slug}`}
          variant="secondary"
          size="sm"
          className="shrink-0"
        >
          <span className="hidden sm:inline">Ver mi perfil público</span>
          <span className="sm:hidden">Mi perfil</span>
          <ExternalLink size={15} aria-hidden="true" />
        </ButtonLink>
      </div>
    </header>
  );
}

