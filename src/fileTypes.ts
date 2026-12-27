import type { LocalProfile } from "./types";
import { t } from "./i18n";

// Files Daymap lists carry a small badge with their extension. Each kind of
// file has its own colour, and the colours can be changed in Appearance. The
// defaults live here so a saved profile only stores what the user changed.

export interface FileTypeGroup {
  id: string;
  label: string;
  /// The badge colour before the user picks another one.
  colour: string;
  extensions: string[];
}

export const FILE_TYPE_GROUPS: FileTypeGroup[] = [
  {
    id: "document",
    label: "Documents",
    colour: "#2e66de",
    extensions: ["doc", "docx", "odt", "rtf", "txt", "md", "pages"],
  },
  {
    id: "spreadsheet",
    label: "Spreadsheets",
    colour: "#219c66",
    extensions: ["xls", "xlsx", "csv", "ods", "numbers"],
  },
  {
    id: "slides",
    label: "Presentations",
    colour: "#e28a22",
    extensions: ["ppt", "pptx", "odp", "key"],
  },
  {
    id: "pdf",
    label: "PDF",
    colour: "#d94047",
    extensions: ["pdf"],
  },
  {
    id: "image",
    label: "Pictures",
    colour: "#7b55d9",
    extensions: [
      "png",
      "jpg",
      "jpeg",
      "gif",
      "webp",
      "heic",
      "heif",
      "svg",
      "bmp",
      "tif",
      "tiff",
    ],
  },
  {
    id: "audio",
    label: "Audio",
    colour: "#0d9488",
    extensions: ["mp3", "wav", "m4a", "aac", "ogg", "flac", "wma"],
  },
  {
    id: "video",
    label: "Video",
    colour: "#c2410c",
    extensions: ["mp4", "mov", "m4v", "avi", "mkv", "webm", "wmv"],
  },
  {
    id: "archive",
    label: "Archives",
    colour: "#5b6b82",
    extensions: ["zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "iso"],
  },
  {
    id: "code",
    label: "Code and data",
    colour: "#0284c7",
    extensions: [
      "html",
      "htm",
      "css",
      "js",
      "jsx",
      "ts",
      "tsx",
      "json",
      "xml",
      "yml",
      "yaml",
      "py",
      "java",
      "cs",
      "cpp",
      "c",
      "h",
      "sql",
      "sh",
      "ipynb",
    ],
  },
];

/// A file whose name has no extension, or whose extension has no group, still
/// gets a badge: a neutral one that says FILE.
export const OTHER_FILE_COLOUR = "#64748b";

const GROUP_BY_EXTENSION = new Map<string, FileTypeGroup>();
const GROUP_IDS = new Set<string>();
for (const group of FILE_TYPE_GROUPS) {
  GROUP_IDS.add(group.id);
  for (const extension of group.extensions) GROUP_BY_EXTENSION.set(extension, group);
}

const EXTENSION_PATTERN = /^[a-z][a-z0-9]{0,11}$/;

/// A clean lowercase extension, or an empty string. Bare numbers are rejected
/// so a name like "Game 1.2" is not read as a file type.
export function normalizeExtension(value: string): string {
  const text = value.trim().toLowerCase().replace(/^\./, "");
  if (text === "7z") return text;
  return EXTENSION_PATTERN.test(text) ? text : "";
}

/// The extension in a file name, or an empty string when it has none.
export function fileExtension(name?: string | null): string {
  const base = (name ?? "").split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return normalizeExtension(base.slice(dot + 1));
}

export interface FileType {
  extension: string;
  /// What the badge shows: the extension in capitals, or FILE.
  label: string;
  colour: string;
  /// The group the extension belongs to, or an empty string.
  group: string;
}

/// The badge for one file. `extensionHint` is used when the name has none,
/// which is what the download and the type lookup fill in.
export function fileTypeFor(
  profile: Pick<LocalProfile, "fileTypeColours"> | null | undefined,
  name?: string | null,
  extensionHint?: string | null,
): FileType {
  const extension = fileExtension(name) || normalizeExtension(extensionHint ?? "");
  const group = extension ? GROUP_BY_EXTENSION.get(extension) : undefined;
  const overrides = profile?.fileTypeColours ?? {};
  const custom = (extension ? overrides[extension] : "") || (group ? overrides[group.id] : "");
  return {
    extension,
    label: extension ? extension.toUpperCase() : t("FILE"),
    colour: custom || group?.colour || OTHER_FILE_COLOUR,
    group: group?.id ?? "",
  };
}

/// Copies the profile with one colour set: a group id for every extension in
/// that group, or an extension on its own. An empty colour removes the
/// override so the default comes back.
export function withFileTypeColour(
  profile: LocalProfile,
  key: string,
  colour: string,
): LocalProfile {
  const id = GROUP_IDS.has(key) ? key : normalizeExtension(key);
  if (!id) return profile;
  const fileTypeColours = { ...(profile.fileTypeColours ?? {}) };
  if (colour) fileTypeColours[id] = colour;
  else delete fileTypeColours[id];
  return { ...profile, fileTypeColours };
}

/// The extensions the user added themselves, in the order they were added.
export function customFileExtensions(profile: LocalProfile): string[] {
  return Object.keys(profile.fileTypeColours ?? {}).filter(
    (key) => !GROUP_IDS.has(key) && !GROUP_BY_EXTENSION.has(key) && normalizeExtension(key),
  );
}

/// The file names shown in the Appearance preview, one per common kind plus a
/// name with no extension.
export const FILE_TYPE_PREVIEW_NAMES = [
  "Fractions worksheet.pdf",
  "Results table.xlsx",
  "Field trip photo.jpg",
  "Revision game.zip",
  "Lesson handout",
];
