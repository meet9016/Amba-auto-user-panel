"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  Gavel,
  Lock,
  LogOut,
  Mail,
  Radio,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { Input } from "@/components/ui";
import { TranslatedText } from "@/components/TranslatedText";
import { useDealerAuth } from "@/context/DealerAuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { dealerFetch } from "@/lib/api";
import {
  formatKm,
  formatPrice,
  getAuctionStatusLabel,
  getHandoverStatusLabel,
  resolveMediaUrl,
} from "@/lib/format";
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";
import { Auction, Bid, NotificationItem } from "@/types";

type DealerLoginField = "email" | "password";
type DealerRegField =
  | "name"
  | "email"
  | "phone"
  | "city"
  | "dealershipName"
  | "licenseNumber"
  | "address"
  | "password";

function formatCountdown(
  endsAt: string,
  nowMs: number,
  endedText: string,
  hUnit: string,
  mUnit: string,
  sUnit: string
) {
  const diff = new Date(endsAt).getTime() - nowMs;
  if (diff <= 0) return endedText;
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return hrs > 0
    ? `${hrs}${hUnit} ${mins}${mUnit} ${secs}${sUnit}`
    : `${mins}${mUnit} ${secs}${sUnit}`;
}

function auctionBadge(status: string) {
  switch (status) {
    case "LIVE":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "SCHEDULED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "ENDED_PENDING_APPROVAL":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function DealerPortalPage() {
  const { dealer, loading, loginDealer, registerDealer, logoutDealer } =
    useDealerAuth();
  const { t } = useLanguage();

  // Auth form state
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    dealershipName: "",
    licenseNumber: "",
    address: "",
  });
  const [loginErrors, setLoginErrors] = useState<FieldErrors<DealerLoginField>>({});
  const [regErrors, setRegErrors] = useState<FieldErrors<DealerRegField>>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"auctions" | "bids" | "notifications">(
    "auctions"
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [wonAuctions, setWonAuctions] = useState<Auction[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const loadDealerData = useCallback(async () => {
    if (!dealer) return;
    setDataLoading(true);
    try {
      const [aucs, bidRes, notifs] = await Promise.all([
        dealerFetch<Auction[]>(
          statusFilter ? `/dealer/auctions?status=${statusFilter}` : "/dealer/auctions"
        ),
        dealerFetch<{ bids: Bid[]; wonAuctions: Auction[] }>("/dealer/bids"),
        dealerFetch<NotificationItem[]>("/dealer/notifications"),
      ]);
      setAuctions(aucs);
      setBids(bidRes.bids);
      setWonAuctions(bidRes.wonAuctions);
      setNotifications(notifs);
    } finally {
      setDataLoading(false);
    }
  }, [dealer, statusFilter]);

  useEffect(() => {
    loadDealerData();
  }, [loadDealerData]);

  const validateLoginField = (
    field: DealerLoginField,
    value: string
  ): string | undefined => {
    if (field === "email") return validateEmail(value, t.dealer.dealerEmail, t.validation);
    return validatePassword(value, t.dealer.password, 6, 100, t.validation);
  };

  const validateRegField = (
    field: DealerRegField,
    value: string
  ): string | undefined => {
    switch (field) {
      case "name":
        return validateRequiredText(value, t.dealer.fullName, 2, 80, t.validation);
      case "email":
        return validateEmail(value, t.dealer.email, t.validation);
      case "phone":
        return validatePhone(value, t.dealer.phone, true, t.validation);
      case "city":
        return validateRequiredText(value, t.dealer.city, 2, 60, t.validation);
      case "dealershipName":
        return validateRequiredText(value, t.dealer.dealershipName, 2, 120, t.validation);
      case "licenseNumber":
        return validateRequiredText(value, t.dealer.licenseNumber, 3, 60, t.validation);
      case "address":
        return validateRequiredText(value, t.dealer.dealershipAddress, 5, 200, t.validation);
      case "password":
        return validatePassword(value, t.dealer.password, 6, 100, t.validation);
    }
  };

  const handleLoginFieldChange = (field: DealerLoginField, value: string) => {
    if (field === "email") setEmail(value);
    else setPassword(value);
    if (loginErrors[field]) {
      setLoginErrors((prev) => ({
        ...prev,
        [field]: validateLoginField(field, value),
      }));
    }
  };

  const handleRegFieldChange = (field: DealerRegField, value: string) => {
    setRegForm((prev) => ({ ...prev, [field]: value }));
    if (regErrors[field]) {
      setRegErrors((prev) => ({
        ...prev,
        [field]: validateRegField(field, value),
      }));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const nextErrors: FieldErrors<DealerLoginField> = {
      email: validateLoginField("email", email),
      password: validateLoginField("password", password),
    };
    setLoginErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      await loginDealer(email.trim(), password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t.dealer.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const nextErrors: FieldErrors<DealerRegField> = {
      name: validateRegField("name", regForm.name),
      email: validateRegField("email", regForm.email),
      phone: validateRegField("phone", regForm.phone),
      city: validateRegField("city", regForm.city),
      dealershipName: validateRegField("dealershipName", regForm.dealershipName),
      licenseNumber: validateRegField("licenseNumber", regForm.licenseNumber),
      address: validateRegField("address", regForm.address),
      password: validateRegField("password", regForm.password),
    };
    setRegErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      await registerDealer({
        name: regForm.name.trim(),
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
        city: regForm.city.trim(),
        password: regForm.password,
        dealershipName: regForm.dealershipName.trim(),
        licenseNumber: regForm.licenseNumber.trim(),
        address: regForm.address.trim(),
      });
      setAuthSuccess(t.dealer.applySuccess);
      setAuthTab("login");
      setEmail(regForm.email.trim());
      setRegErrors({});
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t.dealer.regFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const markAllRead = async () => {
    await dealerFetch("/dealer/notifications/read-all", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  // Unauthenticated Dealer Login / Register Gate
  if (!dealer) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left info */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-8 text-white shadow-xs lg:col-span-5 sm:p-9">
            <div>
              <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-blue-300">
                <Gavel className="h-4 w-4" />
                {t.dealer.deskBadge}
              </div>
              <h1 className="mt-5 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
                {t.dealer.heroTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {t.dealer.heroSubtitle}
              </p>

              <div className="mt-8 space-y-4 text-sm text-slate-200">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{t.dealer.feat1}</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{t.dealer.feat2}</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{t.dealer.feat3}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/60 p-4">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                <ShieldCheck className="h-5 w-5 text-blue-400" />
                {t.dealer.verifiedNetwork}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t.dealer.verifiedNetworkDesc}
              </p>
            </div>
          </div>

          {/* Right auth card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9 lg:col-span-7">
            <div className="flex gap-2 rounded-xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setAuthError(null);
                  setLoginErrors({});
                }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
                  authTab === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.dealer.dealerSignInTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab("register");
                  setAuthError(null);
                  setAuthSuccess(null);
                  setRegErrors({});
                }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
                  authTab === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.dealer.applyDealerTab}
              </button>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {authTab === "login" ? t.dealer.signInTitle : t.dealer.applyTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {authTab === "login" ? t.dealer.signInSub : t.dealer.applySub}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {authError}
              </div>
            )}
            {authSuccess && (
              <div
                role="status"
                className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
              >
                {authSuccess}
              </div>
            )}

            {authTab === "login" ? (
              <form noValidate onSubmit={handleLogin} className="mt-6 space-y-5">
                <Input
                  label={t.dealer.dealerEmail}
                  type="email"
                  autoComplete="email"
                  required
                  leftIcon={<Mail className="h-4 w-4" />}
                  value={email}
                  error={loginErrors.email}
                  onChange={(e) => handleLoginFieldChange("email", e.target.value)}
                  onBlur={(e) =>
                    setLoginErrors((prev) => ({
                      ...prev,
                      email: validateLoginField("email", e.target.value),
                    }))
                  }
                  placeholder="dealer@autovault.com"
                  className="py-3 text-[15px]"
                />
                <Input
                  label={t.dealer.password}
                  type={showLoginPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={
                        showLoginPassword ? t.common.hidePassword : t.common.showPassword
                      }
                      title={
                        showLoginPassword ? t.common.hidePassword : t.common.showPassword
                      }
                      className="text-slate-400 transition hover:text-slate-600"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  value={password}
                  error={loginErrors.password}
                  onChange={(e) => handleLoginFieldChange("password", e.target.value)}
                  onBlur={(e) =>
                    setLoginErrors((prev) => ({
                      ...prev,
                      password: validateLoginField("password", e.target.value),
                    }))
                  }
                  placeholder="••••••••"
                  className="py-3 text-[15px]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? t.dealer.signingIn : t.dealer.enterPortalBtn}
                </button>
              </form>
            ) : (
              <form
                noValidate
                onSubmit={handleRegister}
                className="mt-6 grid gap-4 sm:grid-cols-2"
              >
                <Input
                  label={t.dealer.fullName}
                  autoComplete="name"
                  required
                  value={regForm.name}
                  error={regErrors.name}
                  onChange={(e) => handleRegFieldChange("name", e.target.value)}
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      name: validateRegField("name", e.target.value),
                    }))
                  }
                  placeholder={t.dealer.namePlaceholder}
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.email}
                  type="email"
                  autoComplete="email"
                  required
                  value={regForm.email}
                  error={regErrors.email}
                  onChange={(e) => handleRegFieldChange("email", e.target.value)}
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      email: validateRegField("email", e.target.value),
                    }))
                  }
                  placeholder="amit@dealership.com"
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.phone}
                  type="tel"
                  autoComplete="tel"
                  required
                  value={regForm.phone}
                  error={regErrors.phone}
                  onChange={(e) => handleRegFieldChange("phone", e.target.value)}
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      phone: validateRegField("phone", e.target.value),
                    }))
                  }
                  placeholder="+91 98XXXXXXXX"
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.city}
                  autoComplete="address-level2"
                  required
                  value={regForm.city}
                  error={regErrors.city}
                  onChange={(e) => handleRegFieldChange("city", e.target.value)}
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      city: validateRegField("city", e.target.value),
                    }))
                  }
                  placeholder={t.auth.cityPlaceholder}
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.dealershipName}
                  required
                  value={regForm.dealershipName}
                  error={regErrors.dealershipName}
                  onChange={(e) =>
                    handleRegFieldChange("dealershipName", e.target.value)
                  }
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      dealershipName: validateRegField(
                        "dealershipName",
                        e.target.value
                      ),
                    }))
                  }
                  placeholder={t.dealer.dealershipPlaceholder}
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.licenseNumber}
                  required
                  value={regForm.licenseNumber}
                  error={regErrors.licenseNumber}
                  onChange={(e) =>
                    handleRegFieldChange("licenseNumber", e.target.value)
                  }
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      licenseNumber: validateRegField(
                        "licenseNumber",
                        e.target.value
                      ),
                    }))
                  }
                  placeholder="DL-MH-2024-001"
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.dealershipAddress}
                  containerClassName="sm:col-span-2"
                  required
                  value={regForm.address}
                  error={regErrors.address}
                  onChange={(e) => handleRegFieldChange("address", e.target.value)}
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      address: validateRegField("address", e.target.value),
                    }))
                  }
                  placeholder={t.dealer.addressPlaceholder}
                  className="py-2.5 text-[15px]"
                />
                <Input
                  label={t.dealer.password}
                  type={showRegPassword ? "text" : "password"}
                  autoComplete="new-password"
                  containerClassName="sm:col-span-2"
                  required
                  hint={t.dealer.passwordHint}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={
                        showRegPassword ? t.common.hidePassword : t.common.showPassword
                      }
                      title={
                        showRegPassword ? t.common.hidePassword : t.common.showPassword
                      }
                      className="text-slate-400 transition hover:text-slate-600"
                    >
                      {showRegPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  value={regForm.password}
                  error={regErrors.password}
                  onChange={(e) => handleRegFieldChange("password", e.target.value)}
                  onBlur={(e) =>
                    setRegErrors((prev) => ({
                      ...prev,
                      password: validateRegField("password", e.target.value),
                    }))
                  }
                  placeholder="••••••••"
                  className="py-2.5 text-[15px]"
                />
                <div className="pt-1 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-slate-900 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    {submitting ? t.dealer.submittingApp : t.dealer.submitAppBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Dealer Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">
                {dealer.dealerProfile?.dealershipName || dealer.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.dealer.approvedDealer}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-300">
              {dealer.name} • {dealer.email} • {dealer.dealerProfile?.city || dealer.city}
            </p>
          </div>
        </div>
        <button
          onClick={logoutDealer}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
        >
          <LogOut className="h-4 w-4" />
          {t.dealer.dealerSignOut}
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("auctions")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "auctions"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Gavel className="h-4 w-4" />
            {t.dealer.tabAuctions(auctions.length)}
          </button>
          <button
            onClick={() => setActiveTab("bids")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "bids"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Trophy className="h-4 w-4" />
            {t.dealer.tabBidsWins(bids.length)}
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "notifications"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Bell className="h-4 w-4" />
            {t.dealer.tabNotifications}
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === "auctions" && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
          >
            <option value="">{t.dealer.filterAllActive}</option>
            <option value="LIVE">{t.dealer.filterLive}</option>
            <option value="SCHEDULED">{t.dealer.filterScheduled}</option>
            <option value="ENDED_PENDING_APPROVAL">{t.dealer.filterEndedPending}</option>
          </select>
        )}
      </div>

      {/* Content */}
      <div className="mt-6">
        {dataLoading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : activeTab === "auctions" ? (
          auctions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-xs">
              {t.dealer.noAuctions}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {auctions.map((a) => {
                const img = resolveMediaUrl(a.vehicle?.images?.[0]?.url);
                const isHighest = a.highestBidderId === dealer.id;
                const currentPrice = a.currentHighestBid ?? a.startingPrice;
                return (
                  <div
                    key={a.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="relative h-48 bg-slate-100">
                      <img
                        src={img}
                        alt={a.vehicle?.title || "Auction Vehicle"}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${auctionBadge(
                          a.status
                        )}`}
                      >
                        {a.status === "LIVE" && (
                          <Radio className="h-3.5 w-3.5 animate-pulse" />
                        )}
                        {getAuctionStatusLabel(a.status, t)}
                      </span>
                      <span className="absolute right-3 top-3 rounded-md bg-slate-900/85 px-2.5 py-1 text-xs font-medium text-white">
                        {t.common.round} {a.roundNumber}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[13px] font-medium text-slate-500">
                        {a.auctionCode} • {a.vehicle?.year} •{" "}
                        {a.vehicle ? formatKm(a.vehicle.mileageKm, t.common.km) : ""}
                      </p>
                      <h3 className="mt-1 line-clamp-1 text-base font-bold text-slate-900">
                        <TranslatedText text={a.vehicle?.title} />
                      </h3>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            {a.currentHighestBid ? t.dealer.highestBid : t.dealer.startingPrice}
                          </p>
                          <p className="text-base font-bold text-slate-900">
                            {formatPrice(currentPrice)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            {a.status === "SCHEDULED" ? t.dealer.startsAt : t.dealer.timeLeft}
                          </p>
                          <p className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700">
                            <CalendarClock className="h-3.5 w-3.5" />
                            {a.status === "SCHEDULED"
                              ? new Date(a.startsAt).toLocaleDateString(t.common.locale)
                              : formatCountdown(
                                  a.endsAt,
                                  nowMs,
                                  t.dealer.ended,
                                  t.common.hoursShort,
                                  t.common.minsShort,
                                  t.common.secsShort
                                )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
                        <span>{t.dealer.increment}: {formatPrice(a.bidIncrement)}</span>
                        <span>{a._count?.bids ?? 0} {t.common.bidsCount}</span>
                      </div>

                      {isHighest && (
                        <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                          {t.dealer.holdingHighest}
                        </div>
                      )}

                      <Link
                        href={`/dealer/auctions/${a.id}`}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
                      >
                        <Gavel className="h-4 w-4" />
                        {a.status === "LIVE" ? t.dealer.enterLiveRoom : t.dealer.viewAuction}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === "bids" ? (
          <div className="space-y-8">
            {wonAuctions.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Award className="h-5 w-5 text-emerald-600" />
                  {t.dealer.wonAuctions(wonAuctions.length)}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {wonAuctions.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4"
                    >
                      <img
                        src={resolveMediaUrl(w.vehicle?.images?.[0]?.url)}
                        alt={w.vehicle?.title || "Won Vehicle"}
                        className="h-20 w-28 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-emerald-700">
                          {w.auctionCode} • {t.enums.auctionStatus.APPROVED}
                        </p>
                        <h3 className="font-bold text-slate-900">
                          <TranslatedText text={w.vehicle?.title} />
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {t.dealer.winningBid}: {formatPrice(w.currentHighestBid || 0)}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-600">
                          {t.dealer.handover}:{" "}
                          {getHandoverStatusLabel(
                            w.vehicle?.handover?.status || "PENDING_HANDOVER",
                            t
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="font-bold text-slate-900">{t.dealer.bidHistoryTitle}</h2>
              </div>
              {bids.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  {t.dealer.noBidsPlaced}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">{t.dealer.colVehicle}</th>
                        <th className="px-5 py-3">{t.dealer.colAuction}</th>
                        <th className="px-5 py-3">{t.dealer.colYourBid}</th>
                        <th className="px-5 py-3">{t.dealer.colStatus}</th>
                        <th className="px-5 py-3">{t.dealer.colPlacedAt}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bids.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3 font-medium text-slate-900">
                            <TranslatedText
                              text={b.vehicle?.title || t.common.vehicleFallback}
                            />
                          </td>
                          <td className="px-5 py-3">
                            <Link
                              href={`/dealer/auctions/${b.auctionId}`}
                              className="font-semibold text-blue-600 hover:underline"
                            >
                              {b.auction?.auctionCode} ({t.common.roundShort}
                              {b.roundNumber})
                            </Link>
                          </td>
                          <td className="px-5 py-3 font-bold text-slate-900">
                            {formatPrice(b.amount)}
                          </td>
                          <td className="px-5 py-3">
                            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              {b.isWinning
                                ? t.dealer.winningBidBadge
                                : b.auction?.status
                                ? getAuctionStatusLabel(b.auction.status, t)
                                : ""}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-sm text-slate-500">
                            {new Date(b.createdAt).toLocaleString(t.common.locale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-bold text-slate-900">{t.dealer.notificationsTitle}</h2>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  {t.dealer.markAllRead}
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                {t.dealer.noNotifications}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-5 py-4 ${n.isRead ? "bg-white" : "bg-blue-50/40"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        <TranslatedText text={n.title} />
                      </p>
                      <span className="text-xs text-slate-400">
                        {new Date(n.createdAt).toLocaleString(t.common.locale)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      <TranslatedText text={n.message} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
