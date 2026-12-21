"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Car, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Input } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validatePassword,
} from "@/lib/validation";

type LoginField = "email" | "password";

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<LoginField>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateField = (field: LoginField, value: string): string | undefined => {
    if (field === "email") {
      return validateEmail(value, t.auth.emailAddress, t.validation);
    }
    return validatePassword(value, t.auth.password, 6, 100, t.validation);
  };

  const handleFieldChange = (field: LoginField, value: string) => {
    if (field === "email") setEmail(value);
    else setPassword(value);

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validateField(field, value),
      }));
    }
  };

  const handleFieldBlur = (field: LoginField, value: string) => {
    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateField(field, value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nextErrors: FieldErrors<LoginField> = {
      email: validateField("email", email),
      password: validateField("password", password),
    };
    setFieldErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.loginFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-[460px] items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Car className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {t.auth.customerSignIn}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {t.auth.customerSignInSub}
            </p>
          </div>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label={t.auth.emailAddress}
            type="email"
            autoComplete="email"
            required
            leftIcon={<Mail className="h-4 w-4" />}
            value={email}
            error={fieldErrors.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            onBlur={(e) => handleFieldBlur("email", e.target.value)}
            placeholder="you@example.com"
          />

          <Input
            label={t.auth.password}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            leftIcon={<Lock className="h-4 w-4" />}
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
            value={password}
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
            {loading ? t.auth.signingIn : t.auth.signInBtn}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {t.auth.newToAutoVault}{" "}
          <Link href="/register" className="font-semibold text-blue-600 hover:underline">
            {t.auth.createFreeAccountLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
