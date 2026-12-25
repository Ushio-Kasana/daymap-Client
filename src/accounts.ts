import { invoke } from "./api";
import type { CanvasAccount, DaymapUser } from "./types";

// Saved accounts for both portals. Each account has its own sign-in stored by
// the backend (keychain entry on desktop/iOS, private app file elsewhere) and
// its own local profile key, so switching never mixes data between accounts.

export interface SavedDaymapAccount {
  id: string;
  name: string;
  detail: string;
  biometric: boolean;
  /// The account came from a paired device and has no sign-in on this device
  /// yet. It cannot be opened until the user signs in to it here.
  needsSignIn: boolean;
}

export interface SavedCanvasAccount {
  instance: string;
  baseUrl: string;
  userId: string;
  name: string;
  savedAt: string;
  biometric: boolean;
  needsSignIn: boolean;
}

export interface AccountsState {
  daymap: { active: string; accounts: SavedDaymapAccount[] };
  canvas: { active: string; accounts: SavedCanvasAccount[] };
  daymapGuest: boolean;
  canvasGuest: boolean;
}

export const EMPTY_ACCOUNTS: AccountsState = {
  daymap: { active: "", accounts: [] },
  canvas: { active: "", accounts: [] },
  daymapGuest: false,
  canvasGuest: false,
};

/// Canvas accounts are identified by their address and user id together, so
/// the same address can hold accounts from different users (or schools).
export function canvasKey(account: { baseUrl: string; userId: string }): string {
  return `${account.baseUrl}|${account.userId}`;
}

export async function loadAccounts(): Promise<AccountsState> {
  const [daymap, canvas, daymapGuest, canvasGuest] = await Promise.all([
    invoke<{ active: string; accounts: SavedDaymapAccount[] }>("daymap_accounts"),
    invoke<{ active: string; accounts: SavedCanvasAccount[] }>("canvas_accounts"),
    invoke<boolean>("daymap_guest").catch(() => false),
    invoke<boolean>("canvas_guest").catch(() => false),
  ]);
  return { daymap, canvas, daymapGuest, canvasGuest };
}

export function switchDaymapAccount(id: string): Promise<DaymapUser> {
  return invoke<DaymapUser>("daymap_switch_account", { id });
}

export function switchCanvasAccount(id: string): Promise<CanvasAccount> {
  return invoke<CanvasAccount>("canvas_switch_account", { id });
}

export function removeDaymapAccount(id: string): Promise<DaymapUser | null> {
  return invoke<DaymapUser | null>("daymap_remove_account", { id });
}

export function removeCanvasAccount(id: string): Promise<CanvasAccount | null> {
  return invoke<CanvasAccount | null>("canvas_remove_account", { id });
}

export function setDaymapBiometric(id: string, enabled: boolean): Promise<void> {
  return invoke("daymap_set_biometric", { id, enabled });
}

export function setCanvasBiometric(id: string, enabled: boolean): Promise<void> {
  return invoke("canvas_set_biometric", { id, enabled });
}
