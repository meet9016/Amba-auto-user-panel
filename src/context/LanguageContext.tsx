"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dictionaries, Language, Translations } from "@/i18n";
import { getInstantTranslation } from "@/i18n/dynamicMap";

const STORAGE_KEY = "autovault_user_lang";
const CACHE_STORAGE_KEY = "autovault_tr_cache_v1";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: dictionaries.en,
});

function isValidLanguage(value: string | null): value is Language {
  return value === "en" || value === "hi" || value === "kn";
}

// Client-side translation cache & batched request queue for dynamic DB content
const dynamicCache: Record<"hi" | "kn", Record<string, string>> = {
  hi: {},
  kn: {},
};
let cacheHydrated = false;
const pendingSet: Record<"hi" | "kn", Set<string>> = {
  hi: new Set(),
  kn: new Set(),
};
const inflightSet: Record<"hi" | "kn", Set<string>> = {
  hi: new Set(),
  kn: new Set(),
};
const listeners = new Set<() => void>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function hydrateDynamicCache() {
  if (cacheHydrated || typeof window === "undefined") return;
  cacheHydrated = true;
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<Record<"hi" | "kn", Record<string, string>>>;
    if (parsed.hi) Object.assign(dynamicCache.hi, parsed.hi);
    if (parsed.kn) Object.assign(dynamicCache.kn, parsed.kn);
  } catch {
    // Ignore corrupt cache
  }
}

function persistDynamicCache() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(dynamicCache));
  } catch {
    // Ignore storage quota errors
  }
}

async function flushQueue(target: "hi" | "kn") {
  const items = Array.from(pendingSet[target]);
  pendingSet[target].clear();
  if (items.length === 0) return;

  items.forEach((txt) => inflightSet[target].add(txt));

  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target, texts: items }),
    });
    if (res.ok) {
      const data = (await res.json()) as { translations?: Record<string, string> };
      const map = data.translations || {};
      let updated = false;
      for (const [orig, tr] of Object.entries(map)) {
        if (tr) {
          dynamicCache[target][orig] = tr;
          updated = true;
        }
      }
      if (updated) {
        persistDynamicCache();
        listeners.forEach((fn) => fn());
      }
    }
  } catch {
    // Keep original text on transient error
  } finally {
    items.forEach((txt) => inflightSet[target].delete(txt));
  }
}

function enqueueTranslation(text: string, target: "hi" | "kn") {
  const trimmed = text.trim();
  if (!trimmed) return;
  hydrateDynamicCache();
  if (
    getInstantTranslation(trimmed, target) !== null ||
    dynamicCache[target][trimmed] ||
    inflightSet[target].has(trimmed) ||
    pendingSet[target].has(trimmed)
  ) {
    return;
  }

  pendingSet[target].add(trimmed);
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushQueue("hi");
    void flushQueue("kn");
  }, 25);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    hydrateDynamicCache();
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLanguage(saved)) {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: dictionaries[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/**
 * Translates any dynamic text (from backend DB, specs, banners, notifications, etc.)
 * into the active language using instant dictionaries + cached backend translation.
 */
export function useTranslatedText(text?: string | null): string {
  const { language } = useLanguage();
  const [, setVersion] = useState(0);
  const raw = text ?? "";
  const trimmed = raw.trim();

  useEffect(() => {
    if (language === "en" || !trimmed) return;
    hydrateDynamicCache();
    const bump = () => setVersion((v) => v + 1);
    listeners.add(bump);
    enqueueTranslation(trimmed, language);
    return () => {
      listeners.delete(bump);
    };
  }, [language, trimmed]);

  if (!trimmed || language === "en") return raw;
  const instant = getInstantTranslation(trimmed, language);
  if (instant !== null) return instant;
  hydrateDynamicCache();
  return dynamicCache[language][trimmed] ?? raw;
}
