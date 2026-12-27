import { useSyncExternalStore } from "react";
import common from "./locales/common";
import shell from "./locales/shell";
import misc from "./locales/misc";
import tasks from "./locales/tasks";
import messages from "./locales/messages";
import settings from "./locales/settings";
import canvas from "./locales/canvas";

// Interface languages. English is the source language: the text passed to `t`
// is the key, and each locale catalog maps that text to its own translation.
// A missing translation falls back to the English text, so a new string never
// leaves a blank spot on screen.

export type Language = "en" | "zh" | "ja" | "hi" | "ko" | "ru" | "de";
export type PluralRule = "zero" | "one" | "two" | "few" | "many" | "other";

/// A translated string, or one form per plural category for a count.
export type Message = string | Partial<Record<PluralRule, string>>;

/// Translations keyed by the English source text. Placeholders look like
/// `{name}` and are filled from the variables passed to `t`.
export type Catalog = Record<string, Message>;

/// One area of the interface, with a catalog per language. `en` is only needed
/// when the English form differs from the key, such as a plural pair.
export type AreaCatalog = Partial<Record<Language, Catalog>>;

export interface LanguageOption {
  id: Language;
  /// The language name in that language, so it is readable from any locale.
  label: string;
  /// The locale used for dates and numbers.
  locale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { id: "en", label: "English", locale: "en-AU" },
  { id: "zh", label: "简体中文", locale: "zh-CN" },
  { id: "ja", label: "日本語", locale: "ja-JP" },
  { id: "hi", label: "हिन्दी", locale: "hi-IN" },
  { id: "ko", label: "한국어", locale: "ko-KR" },
  { id: "ru", label: "Русский", locale: "ru-RU" },
  { id: "de", label: "Deutsch", locale: "de-DE" },
];

/// The interface language is a device preference, not part of an account
/// profile or a shared configuration, so it is stored on its own.
const STORAGE_KEY = "daymap.language.v1";

const AREA_CATALOGS: AreaCatalog[] = [
  common,
  shell,
  misc,
  tasks,
  messages,
  settings,
  canvas,
];

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((option) => option.id === value);
}

const catalogs: Record<Language, Catalog> = {
  en: {},
  zh: {},
  ja: {},
  hi: {},
  ko: {},
  ru: {},
  de: {},
};

for (const area of AREA_CATALOGS) {
  for (const option of LANGUAGES) {
    const entries = area[option.id];
    if (entries) Object.assign(catalogs[option.id], entries);
  }
}

function readStoredLanguage(): Language {
  try {
    if (typeof window === "undefined") return "en";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isLanguage(saved) ? saved : "en";
  } catch {
    // Unavailable storage means the default language.
    return "en";
  }
}

let currentLanguage: Language = readStoredLanguage();
const listeners = new Set<() => void>();

function applyDocumentLanguage(language: Language): void {
  if (typeof document === "undefined") return;
  // Every language offered is written left to right.
  document.documentElement.lang = language;
  document.documentElement.dir = "ltr";
  document.documentElement.dataset.language = language;
}

applyDocumentLanguage(currentLanguage);

export function getLanguage(): Language {
  return currentLanguage;
}

export function setLanguage(language: Language): void {
  if (!isLanguage(language) || language === currentLanguage) return;
  currentLanguage = language;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // The choice still applies for this session when storage is unavailable.
  }
  applyDocumentLanguage(language);
  for (const listener of listeners) listener();
}

export function subscribeLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/// Re-renders the calling component when the language changes. The app shell
/// calls this once so every page below it picks up the new text.
export function useLanguage(): Language {
  return useSyncExternalStore(subscribeLanguage, getLanguage, getLanguage);
}

export function languageLocale(language: Language = currentLanguage): string {
  return LANGUAGES.find((option) => option.id === language)?.locale ?? "en-AU";
}

export function languageLabel(language: Language): string {
  return LANGUAGES.find((option) => option.id === language)?.label ?? language;
}

function pluralRule(language: Language, count: number): PluralRule {
  try {
    return new Intl.PluralRules(languageLocale(language)).select(count) as PluralRule;
  } catch {
    return "other";
  }
}

function resolve(language: Language, key: string, count: number): string {
  const entry = catalogs[language][key];
  if (typeof entry === "string") return entry;
  if (entry) {
    const rule = pluralRule(language, count);
    const form = entry[rule] ?? entry.other;
    if (form !== undefined) return form;
  }
  if (language !== "en") {
    // Fall back to the English catalog entry (which may hold plural forms),
    // then to the key itself.
    const english = catalogs.en[key];
    if (typeof english === "string") return english;
    if (english) {
      const rule = pluralRule("en", count);
      const form = english[rule] ?? english.other;
      if (form !== undefined) return form;
    }
  }
  return key;
}

/// Translates a key into the current language. Placeholders such as `{count}`
/// are filled from `vars`; when a catalog holds plural forms, the form is
/// picked from `vars.count`.
export function t(
  key: string,
  vars?: Record<string, string | number>,
): string {
  const count = Number(vars?.count ?? 0);
  let text = resolve(currentLanguage, key, count);
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
    );
  }
  return text;
}

/// Translates into a specific language rather than the current one.
export function translate(
  language: Language,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const count = Number(vars?.count ?? 0);
  let text = resolve(language, key, count);
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
    );
  }
  return text;
}

/// Formats a number with the locale of the current language.
export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  try {
    return new Intl.NumberFormat(languageLocale(), options).format(value);
  } catch {
    return String(value);
  }
}

/// Formats a date or time with the locale of the current language.
export function formatDateTime(
  date: Date | number,
  options: Intl.DateTimeFormatOptions,
): string {
  try {
    return new Intl.DateTimeFormat(languageLocale(), options).format(date);
  } catch {
    return new Date(date).toLocaleString();
  }
}
