"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  validateAccountForm,
  validateChangePasswordForm,
} from "@/lib/validation/panel";

export type AccountActionResult =
  | { status: "ok"; message: string }
  | { status: "error"; message: string };

/**
 * Actualiza el nombre en `public.profiles` (solo `full_name`; `account_status` y `deleted_at` están revocados)
 * y, si el correo cambió, solicita cambio de correo en Supabase Auth.
 */
export async function updateAccountAction(input: {
  fullName: string;
  email: string;
}): Promise<AccountActionResult> {
  const user = await requireUser("/panel/configuracion");
  const errors = validateAccountForm(input);
  const firstError = Object.values(errors).find(Boolean);
  if (firstError) {
    return { status: "error", message: firstError };
  }

  const supabase = await createServerSupabaseClient();
  const cleanName = input.fullName.trim();
  const cleanEmail = input.email.trim().toLowerCase();

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: cleanName })
    .eq("id", user.id);

  if (profileError) {
    return {
      status: "error",
      message: "No pudimos actualizar tu nombre. Intenta nuevamente.",
    };
  }

  let emailChanged = false;
  if (user.email && cleanEmail !== user.email.toLowerCase()) {
    const { error: emailError } = await supabase.auth.updateUser({
      email: cleanEmail,
    });
    if (emailError) {
      return {
        status: "error",
        message:
          "Guardamos tu nombre, pero no pudimos iniciar el cambio de correo. Intenta más tarde.",
      };
    }
    emailChanged = true;
  }

  revalidatePath("/panel/configuracion");

  return {
    status: "ok",
    message: emailChanged
      ? "Nombre guardado. Revisa tu nuevo correo para confirmar el cambio de dirección."
      : "Datos de cuenta guardados correctamente.",
  };
}

/**
 * Cambia la contraseña del usuario autenticado verificando primero su contraseña actual.
 */
export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AccountActionResult> {
  const user = await requireUser("/panel/configuracion");
  const errors = validateChangePasswordForm(input);
  const firstError = Object.values(errors).find(Boolean);
  if (firstError) {
    return { status: "error", message: firstError };
  }

  if (!user.email) {
    return { status: "error", message: "No pudimos verificar tu cuenta." };
  }

  const supabase = await createServerSupabaseClient();

  // Verificar contraseña actual antes de cambiar
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: input.currentPassword,
  });

  if (verifyError) {
    return {
      status: "error",
      message: "La contraseña actual no es correcta.",
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: input.newPassword,
  });

  if (updateError) {
    return {
      status: "error",
      message:
        "No pudimos actualizar tu contraseña. Usa una distinta a la anterior.",
    };
  }

  await supabase.auth.signOut({ scope: "others" });

  return {
    status: "ok",
    message:
      "Tu contraseña se actualizó correctamente y cerramos tus otras sesiones abiertas.",
  };
}

/**
 * Solicita la baja de cuenta marcando `deleted_at = now()` vía RPC `request_account_deletion`
 * (oculta el perfil público de inmediato y da 30 días de gracia antes de la purga),
 * cierra sesión y redirige a `/login?aviso=cuenta_eliminada`.
 */
export async function requestAccountDeletionAction(): Promise<AccountActionResult> {
  await requireUser("/panel/configuracion");
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.rpc("request_account_deletion");
  if (error) {
    return {
      status: "error",
      message:
        "No pudimos procesar la solicitud de baja en este momento. Intenta nuevamente.",
    };
  }

  await supabase.auth.signOut();
  redirect("/login?aviso=cuenta_eliminada");
}
