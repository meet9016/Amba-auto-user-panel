"use client";

import { useTranslatedText } from "@/context/LanguageContext";

export function TranslatedText({ text }: { text?: string | null }) {
  const translated = useTranslatedText(text);
  return <>{translated}</>;
}
