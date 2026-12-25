import { invoke } from "./api";
import {
  loadCanvasConfig,
  sanitizeLocalProfile,
  type CanvasAppearanceConfig,
} from "./localProfile";
import type { LocalProfile, OverdueSettings } from "./types";

// A configuration is the local profile plus the overdue rules kept for this
// account: colours, themes, class and teacher names, the display name and
// picture, and which classes are muted or which tasks were marked not overdue.
// It never includes anything from Daymap itself, and nothing here leaves the
// two devices the user chose.

const FORMAT = "daymap-config";
/// The document version stays at 1: `settings` is an optional extra field, so a
/// build that predates it applies the profile and ignores the rules instead of
/// rejecting the whole file as too new.
const FORMAT_VERSION = 1;

interface ConfigDocument {
  format: typeof FORMAT;
  version: number;
  exportedAt: string;
  profile: LocalProfile;
  settings?: OverdueSettings;
  /// Canvas's own appearance when it is separate from Daymap's, so pairing
  /// and files carry both portals' settings together.
  canvas?: { separate: boolean; profile: LocalProfile };
}

/// Everything a configuration carries. A version 1 document has no settings,
/// so `settings` is null and the receiving device keeps its own. `canvas` is
/// null when the document did not include Canvas settings.
export interface ConfigContents {
  profile: LocalProfile;
  settings: OverdueSettings | null;
  canvas: CanvasAppearanceConfig | null;
}

function cleanCanvas(value: unknown): CanvasAppearanceConfig | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  return {
    separate: record.separate === true,
    profile: sanitizeLocalProfile(record.profile),
  };
}

/// Muted classes and not-overdue tasks come from another device, so unknown
/// shapes are dropped and both lists are capped before they reach the app.
function cleanSettings(value: unknown): OverdueSettings | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const mutedClasses = Array.isArray(record.mutedClasses)
    ? record.mutedClasses
        .filter((entry): entry is string => typeof entry === "string")
        .map((entry) => entry.trim().slice(0, 80))
        .filter((entry) => entry.length > 0)
        .slice(0, 200)
    : [];
  const notOverdueTaskIds = Array.isArray(record.notOverdueTaskIds)
    ? record.notOverdueTaskIds
        .filter(
          (entry): entry is number =>
            typeof entry === "number" && Number.isFinite(entry),
        )
        .map((entry) => Math.trunc(entry))
        .filter((entry) => entry > 0)
        .slice(0, 2000)
    : [];
  return { mutedClasses, notOverdueTaskIds };
}

export function buildConfigDocument(
  profile: LocalProfile,
  settings?: OverdueSettings,
  canvas?: CanvasAppearanceConfig | null,
): string {
  const cleaned = settings ? cleanSettings(settings) : null;
  const body: ConfigDocument = {
    format: FORMAT,
    version: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    profile: sanitizeLocalProfile(profile),
    ...(cleaned ? { settings: cleaned } : {}),
    ...(canvas
      ? {
          canvas: {
            separate: canvas.separate === true,
            profile: sanitizeLocalProfile(canvas.profile),
          },
        }
      : {}),
  };
  return JSON.stringify(body, null, 2);
}

/// The document for this device right now: the profile on screen, the overdue
/// rules and the Canvas appearance currently stored here.
export function buildDeviceConfigDocument(
  profile: LocalProfile,
  settings?: OverdueSettings,
): string {
  return buildConfigDocument(profile, settings, loadCanvasConfig());
}

/// What a configuration holds, ignoring the moment it was built. Two devices
/// compare this to decide whether an arriving configuration would actually
/// change anything, so an unchanged copy does not bounce back and forth.
export function configSignature(
  profile: LocalProfile,
  settings?: OverdueSettings | null,
  canvas?: CanvasAppearanceConfig | null,
): string {
  return JSON.stringify({
    profile: sanitizeLocalProfile(profile),
    settings: settings ? cleanSettings(settings) : null,
    canvas: canvas
      ? { separate: canvas.separate === true, profile: sanitizeLocalProfile(canvas.profile) }
      : null,
  });
}

/// Read a configuration from a file or from another device. Anything that isn't
/// one of ours, or that has no usable profile, is rejected rather than applied
/// as an empty profile.
export function parseConfig(text: string): ConfigContents {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a Daymap configuration.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("That file isn't a Daymap configuration.");
  }
  const record = parsed as Record<string, unknown>;
  if (record.format !== FORMAT) {
    throw new Error("That file isn't a Daymap configuration.");
  }
  const version = typeof record.version === "number" ? record.version : 0;
  if (version > FORMAT_VERSION) {
    throw new Error("That configuration came from a newer version of Daymap.");
  }
  if (!record.profile || typeof record.profile !== "object") {
    throw new Error("That configuration doesn't contain any settings.");
  }
  return {
    profile: sanitizeLocalProfile(record.profile),
    settings: cleanSettings(record.settings),
    canvas: cleanCanvas(record.canvas),
  };
}

/// Write the configuration next to the user's downloads and return the path.
export async function exportConfig(
  profile: LocalProfile,
  settings?: OverdueSettings,
): Promise<string> {
  const stamp = new Date()
    .toISOString()
    .slice(0, 19)
    .replace(/[:T]/g, "-");
  return invoke<string>("export_config_file", {
    contents: buildDeviceConfigDocument(profile, settings),
    fileName: `daymap-config-${stamp}.json`,
  });
}

/// Announce this device's configuration and wait for another device to take it.
/// Resolves with the address it was sent to.
export async function sendConfig(
  profile: LocalProfile,
  settings?: OverdueSettings,
): Promise<string> {
  return invoke<string>("share_send_config", {
    payload: buildDeviceConfigDocument(profile, settings),
  });
}

/// Listen for a device sending its configuration. The result arrives through
/// the `onConfigReceived` callback.
export async function receiveConfig(): Promise<void> {
  await invoke("share_receive_config");
}

export async function cancelShare(): Promise<void> {
  await invoke("share_cancel");
}

export interface ReceivedConfig {
  profile: LocalProfile;
  settings: OverdueSettings | null;
  canvas: CanvasAppearanceConfig | null;
  from: string;
}
