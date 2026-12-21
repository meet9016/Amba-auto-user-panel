"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { Input } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validateOptionalText,
  validatePassword,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";

type RegisterField = "name" | "email" | "phone" | "city" | "password";

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegisterField>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateField = (field: RegisterField, value: string): string | undefined => {
    switch (field) {
      case "name":
        return validateRequiredText(value, t.auth.fullName, 2, 80, t.validation);
      case "email":
        return validateEmail(value, t.auth.emailAddress, t.validation);
      case "phone":
        return validatePhone(value, t.auth.phone, false, t.validation);
      case "city":
        return validateOptionalText(value, t.auth.city, 2, 60, t.validation);
      case "password":
        return validatePassword(value, t.auth.password, 6, 100, t.validation);
    }
  };

  const handleFieldChange = (field: RegisterField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validateField(field, value),
      }));
    }
  };

  const handleFieldBlur = (field: RegisterField, value: string) => {
    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateField(field, value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nextErrors: FieldErrors<RegisterField> = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
      phone: validateField("phone", form.phone),
      city: validateField("city", form.city),
      password: validateField("password", form.password),
    };
    setFieldErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        city: form.city.trim() || undefined,
        password: form.password,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.registrationFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-[460px] items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {t.auth.createAccountTitle}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {t.auth.createAccountSub}
            </p>
          </div>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label={t.auth.fullName}
            autoComplete="name"
            required
            value={form.name}
            error={fieldErrors.name}
            onChange={(e) => handleFieldChange("name", e.target.value)}
            onBlur={(e) => handleFieldBlur("name", e.target.value)}
            placeholder={t.auth.namePlaceholder}
          />

          <Input
            label={t.auth.emailAddress}
            type="email"
            autoComplete="email"
            required
            value={form.email}
            error={fieldErrors.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            onBlur={(e) => handleFieldBlur("email", e.target.value)}
            placeholder="rahul@example.com"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t.auth.phone}
              type="tel"
              autoComplete="tel"
              value={form.phone}
              error={fieldErrors.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              onBlur={(e) => handleFieldBlur("phone", e.target.value)}
              placeholder="+91 98XXXXXXXX"
            />
            <Input
              label={t.auth.city}
              autoComplete="address-level2"
              value={form.city}
              error={fieldErrors.city}
              onChange={(e) => handleFieldChange("city", e.target.value)}
              onBlur={(e) => handleFieldBlur("city", e.target.value)}
              placeholder={t.auth.cityPlaceholder}
            />
          </div>

          <Input
            label={t.auth.password}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            hint={t.auth.passwordHint}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t.common.hidePassword : t.common.showPassword}
                title={showPassword ? t.common.hidePassword : t.common.showPassword}
                className="text-slate-400 transition hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            value={form.password}
            error={fieldErrors.password}
            onChange={(e) => handleFieldChange("password", e.target.value)}
            onBlur={(e) => handleFieldBlur("password", e.target.value)}
            placeholder="••••••••"
          />

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-3 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? t.auth.creatingAccount : t.auth.createAccountBtn}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {t.auth.alreadyRegistered}{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            {t.auth.signInLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
