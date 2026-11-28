import { invoke, isTauri } from "./api";
import type { MainSection } from "./types";

export type NativeTabId = MainSection | "settings";

export interface NativeTabItem {
  id: NativeTabId;
  label: string;
  symbol: string;
  badge: number;
}

// SF Symbols for the native iOS bar. The web bar uses the app's own icon set,
// so the same sections need a system symbol when they move into UIKit.
const SYMBOLS: Record<NativeTabId, string> = {
  overview: "square.grid.2x2",
  tasks: "checklist",
  messages: "bubble.left.and.bubble.right",
  notices: "megaphone",
  timetable: "calendar",
  settings: "gearshape",
};

export function nativeTabSymbol(id: NativeTabId): string {
  return SYMBOLS[id];
}

/**
 * The native bar is drawn by a Swift plugin, so it only exists in the iOS app.
 * Everywhere else the CSS tab bar stays in charge.
 */
export function supportsNativeTabBar(): boolean {
  if (!isTauri()) return false;
  return /iP(hone|ad|od)/.test(navigator.userAgent);
}

export async function updateNativeTabBar(
  items: NativeTabItem[],
  selected: NativeTabId,
  accent: string,
): Promise<boolean> {
  try {
    await invoke("plugin:glass-tabbar|update", {
      state: { items, selected, accent: accent || null },
    });
    return true;
  } catch {
    return false;
  }
}

export async function hideNativeTabBar(): Promise<void> {
  try {
    await invoke("plugin:glass-tabbar|hide");
  } catch {
    // The plugin is iOS-only; a failure here just leaves the CSS bar in place.
  }
}

/** Maps a tap from the native bar onto the app's own sections. */
export function nativeTabSection(id: string): MainSection | "settings" | null {
  if (id === "settings") return "settings";
  if (
    id === "overview" ||
    id === "tasks" ||
    id === "messages" ||
    id === "notices" ||
    id === "timetable"
  ) {
    return id;
  }
  return null;
}
