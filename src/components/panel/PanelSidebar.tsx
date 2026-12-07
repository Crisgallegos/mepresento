"use client";

import {
  BarChart3,
  Briefcase,
  CreditCard,
  Images,
  LayoutDashboard,
  MessageSquare,
  QrCode,
  Settings,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PANEL_PRIMARY_NAV,
  PANEL_SECONDARY_NAV,
  type PanelNavIconKey,
} from "@/components/panel/panel-nav";
import { ProfessionalAvatar } from "@/components/profile/ProfessionalAvatar";
import { cn } from "@/lib/utils/cn";
import type { Professional } from "@/types";

export function PanelNavIcon({
  icon,
  size = 18,
}: {
  icon: PanelNavIconKey;
  size?: number;
}) {
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard size={size} aria-hidden="true" />;
    case "profile":
      return <UserRound size={size} aria-hidden="true" />;
    case "services":
      return <Briefcase size={size} aria-hidden="true" />;
    case "gallery":
      return <Images size={size} aria-hidden="true" />;
    case "reviews":
      return <MessageSquare size={size} aria-hidden="true" />;
    case "cards":
      return <QrCode size={size} aria-hidden="true" />;
    case "stats":
      return <BarChart3 size={size} aria-hidden="true" />;
    case "billing":
      return <CreditCard size={size} aria-hidden="true" />;
    case "settings":
      return <Settings size={size} aria-hidden="true" />;
  }
}

export function PanelSidebar({
  professional,
}: {
  professional: Professional;
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Navegación del panel"
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200/90 lg:bg-white"
    >
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-brand-950"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
            m
          </span>
          <span>mepresento</span>
        </Link>
        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
          Panel
        </span>
      </div>

      {/* Navegación */}
      <nav
        aria-label="Secciones del panel"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {PANEL_PRIMARY_NAV.map((item) => {
            const isActive = item.href === pathname;
            return (
              <li key={item.id}>
                <Link
                  href={item.href ?? "/panel"}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-700 hover:bg-slate-100 hover:text-brand-950"
                  )}
                >
                  <PanelNavIcon icon={item.icon} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Gestión y cuenta
          </p>
          <ul className="mt-2 space-y-1">
            {PANEL_SECONDARY_NAV.map((item) => {
              const isActive = item.href === pathname;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-700 hover:bg-slate-100 hover:text-brand-950"
                    )}
                  >
                    <PanelNavIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Profesional actual */}
      <div className="shrink-0 border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-surface p-2.5">
          <ProfessionalAvatar professional={professional} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-brand-950">
              {professional.fullName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {professional.category.name}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
