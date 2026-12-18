import { en } from "./en";
import { hi } from "./hi";
import { kn } from "./kn";
import { Language, Translations } from "./types";

export type { Language, Translations } from "./types";

export const dictionaries: Record<Language, Translations> = {
  en,
  hi,
  kn,
};

export const LANGUAGE_OPTIONS: { code: Language; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
];
