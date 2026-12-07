import { redirect } from "next/navigation";

/** Ruta antigua: se mantiene solo para redirigir a /restablecer. */
export default function LegacyUpdatePasswordPage() {
  redirect("/restablecer");
}
