"use client";

import {
  Briefcase,
  CreditCard,
  FolderTree,
  History,
  LayoutDashboard,
  Lock,
  MapPin,
  MessageSquareWarning,
  Receipt,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ADMIN_NAV_GROUPS,
  type AdminNavIconKey,
} from "@/components/admin/admin-nav";
import { hasAdminPermission } from "@/lib/data/admin";
import { cn } from "@/lib/utils/cn";
import type { AdminAccount } from "@/types";

export function AdminNavIcon({
  icon,
  size = 17,
}: {
  icon: AdminNavIconKey;
  size?: number;
}) {
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard size={size} aria-hidden="true" />;
    case "reviews":
      return <MessageSquareWarning size={size} aria-hidden="true" />;
    case "professionals":
      return <Briefcase size={size} aria-hidden="true" />;
    case "users":
      return <Users size={size} aria-hidden="true" />;
    case "cards":
      return <CreditCard size={size} aria-hidden="true" />;
    case "categories":
      return <FolderTree size={size} aria-hidden="true" />;
    case "communes":
      return <MapPin size={size} aria-hidden="true" />;
    case "plans":
      return <Receipt size={size} aria-hidden="true" />;
    case "audit":
      return <History size={size} aria-hidden="true" />;
  }
}

export function AdminSidebar({ admin }: { admin: AdminAccount }) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Navegación de administración"
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-brand-950"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-950 text-sm font-bold text-white">
            m
          </span>
          <span>mepresento</span>
        </Link>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          Admin
        </span>
      </div>

      <nav
        aria-label="Módulos de administración"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.id}>
            <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {group.label}
            </p>
            <ul className="mt-1.5 space-y-1">
              {group.items.map((item) => {
                const isActive = item.href === pathname;
                const allowed = hasAdminPermission(
                  admin,
                  item.requiredPermission
                );

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
                        isActive
                          ? "bg-brand-50 text-brand-700"
                          : allowed
                            ? "text-slate-700 hover:bg-slate-100 hover:text-brand-950"
                            : "text-slate-400 hover:bg-slate-50"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <AdminNavIcon icon={item.icon} />
                        <span>{item.label}</span>
                      </span>
                      {!allowed && (
                        <Lock
                          size={13}
                          aria-label="Sin permiso"
                          className="shrink-0 text-slate-400"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Administrador actual */}
      <div className="shrink-0 border-t border-slate-100 p-4">
        <div className="rounded-2xl bg-surface p-3">
          <p className="truncate text-sm font-bold text-brand-950">
            {admin.fullName}
          </p>
          <p className="truncate text-xs font-medium text-brand-700">
            {admin.roleLabel}
          </p>
          <p className="truncate text-xs text-slate-500">{admin.email}</p>
        </div>
      </div>
    </aside>
  );
}

