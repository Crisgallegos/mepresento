import type { ReactNode } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AuditLogProvider } from "@/components/admin/AuditLogContext";
import type { AdminAccount } from "@/types";

export function AdminShell({
  admin,
  sessionSlot,
  children,
}: {
  admin: AdminAccount;
  sessionSlot?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AuditLogProvider admin={admin}>
      <div className="min-h-dvh bg-surface">
        <AdminSidebar admin={admin} />

        <div className="flex min-h-dvh flex-col lg:pl-64">
          <AdminHeader admin={admin} />

          {sessionSlot && (
            <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
              {sessionSlot}
            </div>
          )}

          <main
            id="contenido-principal"
            className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
          >
            {children}
          </main>
        </div>
      </div>
    </AuditLogProvider>
  );
}

