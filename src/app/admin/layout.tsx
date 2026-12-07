import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SessionBar } from "@/components/auth/SessionBar";
import { getRealAdminAccount } from "@/lib/data/admin-real";

export const metadata: Metadata = {
  title: {
    default: "Administración | mepresento",
    template: "%s | Admin mepresento",
  },
  description: "Panel interno de administración de mepresento.",
  robots: {
    index: false,
    follow: false,
  },
};

async function AuthenticatedAdmin({ children }: { children: ReactNode }) {
  // Rol leído desde user_roles vía RPC; nunca desde user_metadata.
  const admin = await getRealAdminAccount();

  return (
    <AdminShell admin={admin} sessionSlot={<SessionBar email={admin.email} />}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-surface text-sm text-slate-500">
          Verificando acceso…
        </div>
      }
    >
      <AuthenticatedAdmin>{children}</AuthenticatedAdmin>
    </Suspense>
  );
}
