import { Translations } from "@/i18n";

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^[+\d][\d\s()-]{6,19}$/;

type ValidationMessages = Translations["validation"];

export function validateRequiredText(
  value: string,
  label: string,
  minLength = 1,
  maxLength?: number,
  messages?: ValidationMessages
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return messages ? messages.required(label) : `${label} is required`;
  }
  if (trimmed.length < minLength) {
    return messages
      ? messages.minChars(label, minLength)
      : `${label} must be at least ${minLength} characters`;
  }
  if (maxLength !== undefined && trimmed.length > maxLength) {
    return messages
      ? messages.maxChars(label, maxLength)
      : `${label} must be at most ${maxLength} characters`;
  }
  return undefined;
}

export function validateOptionalText(
  value: string,
  label: string,
  minLength = 2,
  maxLength?: number,
  messages?: ValidationMessages
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  if (trimmed.length < minLength) {
    return messages
      ? messages.minChars(label, minLength)
      : `${label} must be at least ${minLength} characters`;
  }
  if (maxLength !== undefined && trimmed.length > maxLength) {
    return messages
      ? messages.maxChars(label, maxLength)
      : `${label} must be at most ${maxLength} characters`;
  }
  return undefined;
}

export function validateEmail(
  value: string,
  label = "Email address",
  messages?: ValidationMessages
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return messages ? messages.required(label) : `${label} is required`;
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return messages
      ? messages.invalidEmail(label)
      : `Enter a valid ${label.toLowerCase()}`;
  }
  return undefined;
}

export function validatePhone(
  value: string,
  label = "Phone number",
  required = true,
  messages?: ValidationMessages
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    if (!required) return undefined;
    return messages ? messages.required(label) : `${label} is required`;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (!PHONE_CHARS_REGEX.test(trimmed) || digits.length < 7 || digits.length > 15) {
    return messages
      ? messages.invalidPhone(label)
      : `Enter a valid ${label.toLowerCase()} (7-15 digits)`;
  }
  return undefined;
}

export function validatePassword(
  value: string,
  label = "Password",
  minLength = 6,
  maxLength = 100,
  messages?: ValidationMessages
): string | undefined {
  if (!value.trim()) {
    return messages ? messages.required(label) : `${label} is required`;
  }
  if (value.length < minLength) {
    return messages
      ? messages.minChars(label, minLength)
      : `${label} must be at least ${minLength} characters`;
  }
  if (value.length > maxLength) {
    return messages
      ? messages.maxChars(label, maxLength)
      : `${label} must be at most ${maxLength} characters`;
  }
  return undefined;
}

export function hasErrors<T extends string>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean);
}
