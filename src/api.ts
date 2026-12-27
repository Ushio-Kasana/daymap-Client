import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { t } from "./i18n";

export { invoke, listen };

export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function errorText(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  return t("Something went wrong.");
}

/// The file name behind a picker result. Phones return URIs (content:// on
/// Android, file:// on iOS) instead of a plain path, so decode and take the
/// last usable segment.
export function fileNameFromPath(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep the raw text when it is not valid percent-encoding.
  }
  const clean = decoded.split(/[?#]/)[0].replace(/\/+$/, "");
  const last = clean.split(/[\\/]/).pop() ?? "";
  const afterColon = last.includes(":") ? last.slice(last.lastIndexOf(":") + 1) : last;
  if (!afterColon || /^\d+$/.test(afterColon)) return "file";
  return afterColon;
}

export async function openExternal(url: string): Promise<void> {
  if (isTauri()) {
    await invoke("open_external", { url });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}
