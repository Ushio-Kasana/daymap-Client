import { invoke } from "./api";

// Pairing links this install with one other install of Daymap, and keeps the
// local configuration (names, colours, themes, overdue rules) in step between
// them while both apps are open. The secret each pair keeps never leaves the
// two devices, and nothing here comes from Daymap itself.

const REVISION_PREFIX = "daymap.sync.v1:";

export interface PairedDevice {
  id: string;
  name: string;
  /// Milliseconds when the two devices were linked.
  pairedAt: number;
  /// Milliseconds of the last configuration the two devices exchanged, or
  /// null when they have not swapped one yet.
  lastSync: number | null;
}

export interface PairStatus {
  deviceId: string;
  deviceName: string;
  pairs: PairedDevice[];
  /// The moment of the configuration this device is advertising, 0 when it has
  /// not synced anything yet.
  updatedAt: number;
}

export interface PairSession {
  /// Six digits shown on this device for the other one to type.
  code: string;
  /// Milliseconds after which the code stops working.
  expiresAt: number;
}

export interface ReceivedDocument {
  /// The account the configuration belongs to. A device signed into another
  /// account ignores it.
  account: string;
  document: string;
  updatedAt: number;
  from: string;
  name: string;
}

export function pairStatus(): Promise<PairStatus> {
  return invoke<PairStatus>("pair_status");
}

/// Show a code on this device and wait for the other one to use it.
export function beginPairing(): Promise<PairSession> {
  return invoke<PairSession>("pair_begin");
}

/// Use a code shown on the other device.
export function joinPairing(code: string): Promise<PairedDevice> {
  return invoke<PairedDevice>("pair_join", { code });
}

export function cancelPairing(): Promise<void> {
  return invoke("pair_cancel");
}

export function forgetPair(id: string): Promise<PairStatus> {
  return invoke<PairStatus>("pair_forget", { id });
}

/// Hand the configuration the app currently shows to the sync service, with
/// the moment of the change it represents.
export function setSyncDocument(
  account: string,
  document: string,
  updatedAt: number,
): Promise<void> {
  return invoke("sync_set_document", { account, document, updatedAt });
}

/// A configuration the background service already holds. The service can
/// receive one before this screen has mounted its listener, so the app reads
/// it back at start instead of relying on the arrival event alone.
export interface HeldSyncDocument {
  account: string;
  document: string;
  updatedAt: number;
}

export function heldSyncDocument(): Promise<HeldSyncDocument | null> {
  return invoke<HeldSyncDocument | null>("sync_held_document");
}

/// Try to reach the paired device now rather than at the next announcement.
export function nudgeSync(): Promise<void> {
  return invoke("sync_nudge");
}

/// What the **Sync accounts** button did. `reached` is how many paired
/// devices answered; the background sync still finishes the swap when none
/// answered this time.
export interface AccountSyncReport {
  devices: number;
  reached: number;
  added: number;
  updated: number;
}

/// Ask paired devices for their account list now, merge it, and announce this
/// device's list so a newer login reaches the other device straight away.
export function syncAccountsNow(): Promise<AccountSyncReport> {
  return invoke<AccountSyncReport>("sync_accounts_now");
}

/// Accounts that arrived from a paired device. They need a sign-in on this
/// device before they can be opened.
export interface ReceivedAccounts {
  added: number;
  updated: number;
  from: string;
  name: string;
}

/// The moment of the last local change for an account, kept in this webview so
/// reopening the app cannot look like a change and overwrite a newer device.
export function loadSyncRevision(account: string): number {
  try {
    const raw = localStorage.getItem(REVISION_PREFIX + account);
    const value = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveSyncRevision(account: string, revision: number): void {
  if (!account || !Number.isFinite(revision) || revision <= 0) return;
  try {
    localStorage.setItem(REVISION_PREFIX + account, String(Math.trunc(revision)));
  } catch {
    // Unavailable storage only means the next launch may look unchanged.
  }
}
