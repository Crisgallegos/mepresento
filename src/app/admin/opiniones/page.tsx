import type { Metadata } from "next";
import { ModerationQueue } from "@/components/admin/ModerationQueue";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  getRealAdminAccount,
  getRealModerationQueue,
} from "@/lib/data/admin-real";

export const metadata: Metadata = {
  title: "Moderación de opiniones",
};

export default async function AdminReviewsPage() {
  const [admin, queue] = await Promise.all([
    getRealAdminAccount(),
    getRealModerationQueue(),
  ]);

  return (
    <PermissionGate
      admin={admin}
      permission="reviews:view"
      moduleLabel="Moderación de opiniones"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-950">
            Moderación de opiniones
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Cola ordenada por antigüedad. Revisa denuncias, mantiene, oculta o
            restaura opiniones dejando registro del motivo.
          </p>
        </div>

        <ModerationQueue initialReports={queue} admin={admin} />
      </div>
    </PermissionGate>
  );
}
