export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
  acceptTerms: boolean;
};

export type RegisterFieldKey = keyof RegisterInput;

export type ValidationResult<T, K extends string> =
  | { success: true; data: T; errors: Partial<Record<K, string>> }
  | { success: false; errors: Partial<Record<K, string>> };

export function validateRegister(
  input: RegisterInput
): ValidationResult<RegisterInput, RegisterFieldKey> {
  const errors: Partial<Record<RegisterFieldKey, string>> = {};

  const fullName = input.fullName.trim();
  if (fullName.length < 3 || fullName.split(/\s+/).filter(Boolean).length < 2) {
    errors.fullName = "Ingresa tu nombre y apellido.";
  }

  const email = input.email.trim().toLowerCase();
  if (!email) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(email)) {
    errors.email = "Ingresa un correo electrónico válido (ej. nombre@correo.cl).";
  }

  if (input.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }

  if (!input.acceptTerms) {
    errors.acceptTerms =
      "Debes aceptar los Términos de uso y la Política de privacidad.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      fullName,
      email,
      password: input.password,
      acceptTerms: true,
    },
    errors: {},
  };
}

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginFieldKey = keyof LoginInput;

export function validateLogin(
  input: LoginInput
): ValidationResult<LoginInput, LoginFieldKey> {
  const errors: Partial<Record<LoginFieldKey, string>> = {};

  const email = input.email.trim().toLowerCase();
  if (!email) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!input.password) {
    errors.password = "Ingresa tu contraseña.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      email,
      password: input.password,
    },
    errors: {},
  };
}

export type RecoverInput = {
  email: string;
};

export type RecoverFieldKey = keyof RecoverInput;

export function validateRecover(
  input: RecoverInput
): ValidationResult<RecoverInput, RecoverFieldKey> {
  const errors: Partial<Record<RecoverFieldKey, string>> = {};

  const email = input.email.trim().toLowerCase();
  if (!email) {
    errors.email = "Ingresa el correo asociado a tu cuenta.";
  } else if (!isValidEmail(email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: { email },
    errors: {},
  };
}

export type NewPasswordInput = {
  password: string;
  confirmPassword: string;
};

export type NewPasswordFieldKey = keyof NewPasswordInput;

export function validateNewPassword(
  input: NewPasswordInput
): ValidationResult<NewPasswordInput, NewPasswordFieldKey> {
  const errors: Partial<Record<NewPasswordFieldKey, string>> = {};

  if (input.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `La nueva contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  } else if (input.password.length > 72) {
    errors.password = "La contraseña puede tener como máximo 72 caracteres.";
  }

  if (input.password !== input.confirmPassword) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return { success: true, data: input, errors: {} };
}

