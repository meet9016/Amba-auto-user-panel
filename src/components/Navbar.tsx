"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car,
  Check,
  ChevronDown,
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { LANGUAGE_OPTIONS } from "@/i18n";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { href: "/", label: t.navbar.home },
    { href: "/cars", label: t.navbar.usedCars },
    { href: "/bikes", label: t.navbar.usedBikes },
    { href: "/dealer", label: t.navbar.dealerAuctions },
    { href: "/contact", label: t.navbar.contact },
  ];

  const activeLanguage =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!langMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLangMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Car className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {t.common.brandPrefix}
              <span className="text-blue-600">{t.common.brandSuffix}</span>
            </span>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              {t.common.brandTagline}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions + Language Switcher */}
        <div className="hidden items-center gap-2 lg:flex">
          {/* Language Dropdown */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              aria-label={t.common.languageLabel}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <Globe className="h-4 w-4 text-blue-600" />
              <span>{activeLanguage.nativeLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  langMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={t.common.languageLabel}
                className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === language;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setLanguage(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                        selected
                          ? "bg-blue-50 font-semibold text-blue-700"
                          : "font-medium text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span>{opt.nativeLabel}</span>
                      {selected && <Check className="h-4 w-4 text-blue-600" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/wishlist"
            aria-label={t.navbar.wishlist}
            title={t.navbar.wishlist}
            className={`rounded-lg border p-2 transition ${
              pathname.startsWith("/wishlist")
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-rose-600"
            }`}
          >
            <Heart
              className={`h-5 w-5 ${
                pathname.startsWith("/wishlist") ? "fill-current" : ""
              }`}
            />
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <LayoutDashboard className="h-4 w-4 text-blue-400" />
                <span>{user.name.split(" ")[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                title={t.navbar.logout}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                {t.navbar.signIn}
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <UserCircle2 className="h-4 w-4" />
                {t.navbar.createAccount}
              </Link>
            </>
          )}
        </div>

        {/* Mobile actions: compact language selector + wishlist icon + hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/wishlist"
            aria-label={t.navbar.wishlist}
            title={t.navbar.wishlist}
            className={`rounded-lg border p-1.5 transition ${
              pathname.startsWith("/wishlist")
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-rose-600"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${
                pathname.startsWith("/wishlist") ? "fill-current" : ""
              }`}
            />
          </Link>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {LANGUAGE_OPTIONS.map((opt) => {
              const selected = opt.code === language;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                    selected
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {opt.code === "en" ? "EN" : opt.code === "hi" ? "हिं" : "ಕನ್ನ"}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            aria-label={t.navbar.toggleMenu}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2">
            <span className="inline-flex items-center gap-1.5 pl-1.5 text-xs font-semibold text-slate-600">
              <Globe className="h-3.5 w-3.5 text-blue-600" />
              {t.common.languageLabel}
            </span>
            <div className="flex gap-1">
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      selected
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {opt.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  pathname === link.href
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {t.navbar.customerDashboard} ({user.name.split(" ")[0]})
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
                >
                  {t.navbar.signOut}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700"
                >
                  {t.navbar.signIn}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t.navbar.register}
                </Link>
              </div>
            )}
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center justify-center gap-2 text-xs font-medium text-slate-500"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              {t.navbar.needHelp}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
