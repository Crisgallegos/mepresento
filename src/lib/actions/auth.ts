"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/redirect";
import {
  ACTIVITY_COOKIE_NAME,
  getActivityCookieOptions,
} from "@/lib/auth/session-timeout";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getRequestSiteUrl(): Promise<string> {
  const headerList = await headers();
  const forwardedHost = headerList.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headerList.get("host")?.trim();
  if (host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
    const proto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    return `${proto}://${host}`;
  }
  return getSiteUrl();
}
import {
  validateLogin,
  validateNewPassword,
  validateRecover,
  validateRegister,
} from "@/lib/validation/auth";

export type AuthActionResult =
  | { status: "ok"; message?: string }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> };

const NOT_CONFIGURED: AuthActionResult = {
  status: "error",
  message: "El acceso no está disponible en este momento. Intenta más tarde.",
};

// Mensajes neutros: nunca revelan si un correo está registrado.
const REGISTER_OK =
  "Si el correo es válido, te enviamos un enlace para confirmar tu cuenta. Revisa también la carpeta de spam.";
const RECOVER_OK =
  "Si el correo está registrado, te enviaremos instrucciones para restablecer tu contraseña.";
const LOGIN_ERROR =
  "Correo o contraseña incorrectos, o tu cuenta aún no está confirmada.";

export async function signUpAction(input: {
  fullName: string;
  email: string;
  password: string;
  acceptTerms: boolean;
}): Promise<AuthActionResult> {
  const parsed = validateRegister({
    fullName: String(input?.fullName ?? ""),
    email: String(input?.email ?? ""),
    password: String(input?.password ?? ""),
    acceptTerms: input?.acceptTerms === true,
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los campos marcados antes de continuar.",
      fieldErrors: parsed.errors as Record<string, string>,
    };
  }
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;

  const supabase = await createServerSupabaseClient();
  const siteUrl = await getRequestSiteUrl();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // Solo el nombre visible; nunca se usa para autorizar.
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl}/auth/confirm?next=/panel`,
    },
  });

  if (error) {
    // "Ya existe" mantiene respuesta neutra para no revelar cuentas registradas.
    if (error.code === "user_already_exists") {
      return { status: "ok", message: REGISTER_OK };
    }

    console.error("[auth:signUp] error", {
      status: error.status,
      code: error.code,
      message: error.message,
    });

    if (error.status === 429 || error.code === "over_email_send_rate_limit") {
      return {
        status: "error",
        message:
          "Se alcanzó el límite temporal de envíos de correo. Intenta nuevamente en unos minutos.",
      };
    }

    if (error.code === "weak_password") {
      return {
        status: "error",
        message: "La contraseña no cumple con los requisitos mínimos de seguridad.",
      };
    }

    if (error.code === "email_address_invalid") {
      return {
        status: "error",
        message: "El correo electrónico ingresado no es válido.",
      };
    }

    return {
      status: "error",
      message: "No pudimos procesar tu registro ahora. Intenta en unos minutos.",
    };
  }
  return { status: "ok", message: REGISTER_OK };
}

export async function signInAction(input: {
  email: string;
  password: string;
  next?: string | null;
}): Promise<AuthActionResult> {
  const parsed = validateLogin({
    email: String(input?.email ?? ""),
    password: String(input?.password ?? ""),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el correo y la contraseña ingresados.",
      fieldErrors: parsed.errors as Record<string, string>,
    };
  }
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.status === 429) {
      return {
        status: "error",
        message: "Demasiados intentos. Espera unos minutos antes de volver a intentar.",
      };
    }
    return { status: "error", message: LOGIN_ERROR };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    ACTIVITY_COOKIE_NAME,
    String(Date.now()),
    getActivityCookieOptions()
  );

  redirect(safeNextPath(input?.next));
}

export async function recoverPasswordAction(input: {
  email: string;
}): Promise<AuthActionResult> {
  const parsed = validateRecover({ email: String(input?.email ?? "") });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Ingresa un correo electrónico válido.",
      fieldErrors: parsed.errors as Record<string, string>,
    };
  }
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;

  const supabase = await createServerSupabaseClient();
  const siteUrl = await getRequestSiteUrl();
  // El resultado se ignora a propósito: la respuesta es siempre la misma.
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/confirm?next=/restablecer`,
  });
  return { status: "ok", message: RECOVER_OK };
}

export async function resendConfirmationAction(input: {
  email: string;
}): Promise<AuthActionResult> {
  const parsed = validateRecover({ email: String(input?.email ?? "") });
  if (!parsed.success) {
    return { status: "error", message: "Ingresa un correo electrónico válido." };
  }
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;

  const supabase = await createServerSupabaseClient();
  const siteUrl = await getRequestSiteUrl();
  await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${siteUrl}/auth/confirm?next=/panel` },
  });
  return {
    status: "ok",
    message: "Si tu cuenta está pendiente de confirmar, te enviamos un nuevo enlace.",
  };
}

export async function updatePasswordAction(input: {
  password: string;
  confirmPassword: string;
}): Promise<AuthActionResult> {
  const parsed = validateNewPassword({
    password: String(input?.password ?? ""),
    confirmPassword: String(input?.confirmPassword ?? ""),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la nueva contraseña.",
      fieldErrors: parsed.errors as Record<string, string>,
    };
  }
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;

  // Segunda capa: la acción vuelve a exigir una sesión válida.
  await requireUser("/restablecer");

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return {
      status: "error",
      message:
        "No pudimos actualizar la contraseña. Usa una distinta a la anterior o pide un enlace nuevo.",
    };
  }

  // Cierra las demás sesiones abiertas con la contraseña anterior.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/panel?aviso=contrasena_actualizada");
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(ACTIVITY_COOKIE_NAME);
  redirect("/login?aviso=sesion_cerrada");
}
