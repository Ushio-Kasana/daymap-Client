import { invoke } from "./api";
import { sanitizeLocalProfile } from "./localProfile";
import type { LocalProfile } from "./types";

// A configuration is the local profile: colours, themes, class and teacher
// names, the display name and picture. It never includes anything from Daymap
// itself, and nothing here leaves the two devices the user chose.

const FORMAT = "daymap-config";
const FORMAT_VERSION = 1;

interface ConfigDocument {
  format: typeof FORMAT;
  version: number;
  exportedAt: string;
  profile: LocalProfile;
}

function document(profile: LocalProfile): string {
  const body: ConfigDocument = {
    format: FORMAT,
    version: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    profile: sanitizeLocalProfile(profile),
  };
  return JSON.stringify(body, null, 2);
}

/// Read a configuration from a file or from another device. Anything that isn't
/// one of ours, or that has no usable profile, is rejected rather than applied
/// as an empty profile.
export function parseConfig(text: string): LocalProfile {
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
  return sanitizeLocalProfile(record.profile);
}

/// Write the configuration next to the user's downloads and return the path.
export async function exportConfig(profile: LocalProfile): Promise<string> {
  const stamp = new Date()
    .toISOString()
    .slice(0, 19)
    .replace(/[:T]/g, "-");
  return invoke<string>("export_config_file", {
    contents: document(profile),
    fileName: `daymap-config-${stamp}.json`,
  });
}

/// Announce this device's configuration and wait for another device to take it.
/// Resolves with the address it was sent to.
export async function sendConfig(profile: LocalProfile): Promise<string> {
  return invoke<string>("share_send_config", { payload: document(profile) });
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
  from: string;
}
