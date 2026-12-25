import type {
  AssessmentTask,
  BackgroundFit,
  CustomTheme,
  DaymapUser,
  Density,
  LocalProfile,
  MainSection,
  MessagePreview,
  OverviewStat,
  SavedGradient,
  Section,
  TaskFilterId,
  TaskGrouping,
  TaskSort,
  TextSize,
  TimetableView,
} from "./types";
import {
  CUSTOM_THEME_DEFAULTS,
  CUSTOM_THEME_MAX_COLOURS,
  CUSTOM_THEME_MIN_COLOURS,
  cloneCustomTheme,
  isBackground,
  isBasicTheme,
  isTheme,
} from "./appearance";
import { classTint, displayName } from "./dates";

// A local profile is cosmetic and account-scoped: it is stored in this app's
// webview storage under a key built from the signed-in Daymap account, never
// sent to Daymap. Clearing browser data or using a different account leaves
// other accounts' profiles alone.

const STORAGE_PREFIX = "daymap.localProfile.v1:";
/// The version whose update banner has already been shown for an account. It is
/// kept apart from the profile so clearing or importing a profile cannot cause
/// the same release to be announced again.
const ALERT_PREFIX = "daymap.updateAlert.v1:";

/// The colours offered for avatars and message senders. They are fixed so a
/// saved colour always resolves, including in the signed-out preview.
export const PROFILE_COLOURS = [
  "#2e66de",
  "#219c66",
  "#e28a22",
  "#d94047",
  "#7b55d9",
  "#0d9488",
  "#c2410c",
  "#5b6b82",
];

/// The five pages in the sidebar's main list, in their default order.
export const MAIN_SECTIONS: MainSection[] = [
  "overview",
  "tasks",
  "messages",
  "notices",
  "timetable",
];

const SECTION_OPTIONS: Section[] = [...MAIN_SECTIONS, "appearance", "settings"];
const DENSITY_OPTIONS: Density[] = ["comfortable", "compact"];
const TEXT_SIZE_OPTIONS: TextSize[] = ["small", "medium", "large", "xlarge"];
const FONT_OPTIONS: LocalProfile["font"][] = [
  "system",
  "rounded",
  "serif",
  "mono",
  "dyslexia",
];
const FIT_OPTIONS: BackgroundFit[] = ["cover", "contain"];
const TASK_FILTER_OPTIONS: TaskFilterId[] = [
  "upcoming",
  "overdue",
  "completed",
  "all",
];
const TASK_SORT_OPTIONS: TaskSort[] = ["due", "class", "name"];
const TASK_GROUP_OPTIONS: TaskGrouping[] = ["date", "class"];
const MESSAGE_PREVIEW_OPTIONS: MessagePreview[] = ["full", "subject", "compact"];
/// The Overview summary cards, in the order they are shown.
export const OVERVIEW_STAT_OPTIONS: OverviewStat[] = [
  "dueSoon",
  "overdue",
  "unread",
  "notices",
];
const TIMETABLE_VIEW_OPTIONS: TimetableView[] = ["day", "week"];

export function emptyLocalProfile(): LocalProfile {
  return {
    displayName: "",
    avatarColour: "",
    avatarImage: "",
    useDaymapPhoto: true,
    theme: "",
    customTheme: cloneCustomTheme(CUSTOM_THEME_DEFAULTS),
    background: "",
    backgroundImage: "",
    backgroundFull: false,
    backgroundDim: 55,
    backgroundBlur: 0,
    backgroundFit: "cover",
    accent: "",
    gradientPresets: [],
    density: "comfortable",
    textSize: "medium",
    font: "system",
    reduceMotion: false,
    reduceTransparency: false,
    sidebarCollapsed: false,
    hiddenSections: [],
    sectionOrder: [...MAIN_SECTIONS],
    defaultSection: "overview",
    showBadges: true,
    overviewStats: [...OVERVIEW_STAT_OPTIONS],
    timetableSaveView: false,
    timetableView: "day",
    taskSaveView: false,
    taskFilter: "upcoming",
    taskSort: "due",
    taskGrouping: "date",
    messagePreview: "full",
    updateAlerts: false,
    classNames: {},
    classIcons: {},
    teacherNames: {},
    senderColours: {},
    classColours: {},
    taskColours: {},
    fileTypeColours: {},
  };
}

/// Whether nothing in the profile differs from a fresh one, so Appearance can
/// hide its reset action. Comparing against the defaults means a preference
/// added later is covered without listing every field here.
export function isDefaultLocalProfile(profile: LocalProfile): boolean {
  const defaults = emptyLocalProfile();
  return (Object.keys(defaults) as Array<keyof LocalProfile>).every(
    (key) => JSON.stringify(profile[key]) === JSON.stringify(defaults[key]),
  );
}

/// The storage key for an account. Falls back through the identifiers Daymap
/// provides so a profile survives even when one field is missing.
export function profileKey(user?: DaymapUser | null): string | null {
  if (!user) return null;
  const school = (user.schoolCode ?? "").trim().toLowerCase();
  const person = String(
    user.daymapID ?? user.contactID ?? user.username ?? "",
  )
    .trim()
    .toLowerCase();
  if (!school && !person) return null;
  return `${school}:${person}`;
}

/// Message colours are keyed by sender name, ignoring case and extra spaces,
/// since Daymap does not give messages a stable sender id.
export function senderKey(name?: string | null): string {
  return (name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

/// Daymap writes the same person differently in different places ("K. Tanaka"
/// on a task, "Kit TANAKA" on a message). Surnames have to match, and a single
/// first initial matches the full first name it stands for.
export function samePersonName(
  left?: string | null,
  right?: string | null,
): boolean {
  const a = nameParts(left);
  const b = nameParts(right);
  if (!a || !b || a.surname !== b.surname) return false;
  if (!a.given || !b.given) return true;
  if (a.given === b.given) return true;
  // Only an initial is allowed to match a longer first name, so "Sam" and
  // "Sally" stay separate people.
  if (a.given.length === 1) return b.given.startsWith(a.given);
  if (b.given.length === 1) return a.given.startsWith(b.given);
  return false;
}

/// Titles are dropped before comparing, so "Mr Moreau" and "M. Moreau" are the
/// same person.
const TITLES = new Set(["mr", "mrs", "ms", "miss", "dr", "prof", "sir"]);

function nameParts(
  name?: string | null,
): { given: string; surname: string } | null {
  const text = (name ?? "")
    // Messages and contacts can carry a staff code in brackets, such as
    // "Rosa ELLIS (ELLRO)", while tasks list the same person without it.
    .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
    .toLowerCase()
    .replace(/[^\p{L}\s,]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  if (text.includes(",")) {
    const [surname, ...rest] = text.split(",");
    const given = rest.join(" ").trim().split(" ").find((word) => word && !TITLES.has(word)) ?? "";
    const trimmed = surname.trim();
    return trimmed ? { given, surname: trimmed } : null;
  }
  const words = text.split(" ").filter((word) => word && !TITLES.has(word));
  if (words.length === 0) return null;
  if (words.length === 1) return { given: "", surname: words[0] };
  return { given: words[0], surname: words[words.length - 1] };
}

/// The stored key already holding this person under another spelling of their
/// name, if there is one.
function matchingNameKey(keys: string[], name?: string | null): string {
  for (const key of keys) {
    if (samePersonName(key, name)) return key;
  }
  return "";
}

/// Class colours are keyed by class name or code, normalised the same way so
/// the timetable and task lists find the same override.
export function classKey(value?: string | null): string {
  return (value ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

/// A profile picture is stored as a small local data URL. Anything else, or a
/// value large enough to bloat storage, is dropped.
function cleanAvatarImage(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length === 0 || text.length > 400_000) return "";
  return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(text) ? text : "";
}

function cleanBackgroundImage(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length === 0 || text.length > 1_500_000) return "";
  return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(text) ? text : "";
}

function cleanColour(value: unknown): string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value.trim())
    ? value.trim().toLowerCase()
    : "";
}

function cleanNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/// The advanced theme is user data, so colours, positions, angle and blur are
/// all clamped and the colour count kept within the editor's limits.
function cleanCustomTheme(value: unknown): CustomTheme {
  const record =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const colours: CustomTheme["colours"] = [];
  if (Array.isArray(record.colours)) {
    for (const entry of record.colours.slice(0, CUSTOM_THEME_MAX_COLOURS)) {
      if (!entry || typeof entry !== "object") continue;
      const stop = entry as Record<string, unknown>;
      const colour = cleanColour(stop.colour);
      if (!colour) continue;
      colours.push({ colour, position: cleanNumber(stop.position, 0, 100, 50) });
    }
  }
  while (colours.length < CUSTOM_THEME_MIN_COLOURS) {
    colours.push(CUSTOM_THEME_DEFAULTS.colours[colours.length]);
  }
  return {
    colours,
    angle: cleanNumber(record.angle, 0, 360, CUSTOM_THEME_DEFAULTS.angle),
    blur: cleanNumber(record.blur, 0, 50, CUSTOM_THEME_DEFAULTS.blur),
  };
}

function oneOf<T extends string>(
  value: unknown,
  options: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && (options as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/// Display overrides for classes and teachers: short local labels kept beside
/// the Daymap names rather than replacing them.
function cleanTextMap(
  value: unknown,
  maxEntries: number,
  maxLength: number,
): Record<string, string> {
  const result: Record<string, string> = {};
  if (!value || typeof value !== "object") return result;
  for (const [key, entry] of Object.entries(
    value as Record<string, unknown>,
  ).slice(0, maxEntries)) {
    const label = key.trim();
    if (!label || typeof entry !== "string") continue;
    const text = entry.trim().slice(0, maxLength);
    if (text) result[label] = text;
  }
  return result;
}

function cleanMainSections(value: unknown): MainSection[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Set<string>(MAIN_SECTIONS);
  const seen = new Set<string>();
  const result: MainSection[] = [];
  for (const entry of value) {
    if (typeof entry !== "string" || !allowed.has(entry) || seen.has(entry)) continue;
    seen.add(entry);
    result.push(entry as MainSection);
  }
  return result;
}

/// A saved order must always list every main section, so one added in a later
/// version cannot go missing from the sidebar.
function cleanSectionOrder(value: unknown): MainSection[] {
  const order = cleanMainSections(value);
  for (const section of MAIN_SECTIONS) {
    if (!order.includes(section)) order.push(section);
  }
  return order;
}

/// Unknown or missing values fall back to every card on, so an existing
/// profile keeps the four cards it always had.
function cleanOverviewStats(value: unknown): OverviewStat[] {
  if (!Array.isArray(value)) return [...OVERVIEW_STAT_OPTIONS];
  const allowed = new Set<string>(value.filter((entry) => typeof entry === "string"));
  return OVERVIEW_STAT_OPTIONS.filter((stat) => allowed.has(stat));
}

function cleanGradientPresets(value: unknown): SavedGradient[] {
  if (!Array.isArray(value)) return [];
  const presets: SavedGradient[] = [];
  const seen = new Set<string>();
  for (const entry of value.slice(0, 12)) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id.trim().slice(0, 40) : "";
    const name = typeof record.name === "string" ? record.name.trim().slice(0, 40) : "";
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    presets.push({ id, name, theme: cleanCustomTheme(record.theme) });
  }
  return presets;
}

/// Anything read back from storage is untrusted, so drop unknown shapes and
/// cap the sender list rather than rendering whatever is in the file.
export function sanitizeLocalProfile(value: unknown): LocalProfile {
  if (!value || typeof value !== "object") return emptyLocalProfile();
  const record = value as Record<string, unknown>;

  const senderColours: Record<string, string> = {};
  if (record.senderColours && typeof record.senderColours === "object") {
    for (const [key, colour] of Object.entries(
      record.senderColours as Record<string, unknown>,
    ).slice(0, 500)) {
      const name = senderKey(key);
      const cleaned = cleanColour(colour);
      if (name && cleaned) senderColours[name] = cleaned;
    }
  }

  const classColours: Record<string, string> = {};
  if (record.classColours && typeof record.classColours === "object") {
    for (const [key, colour] of Object.entries(
      record.classColours as Record<string, unknown>,
    ).slice(0, 300)) {
      const label = classKey(key);
      const cleaned = cleanColour(colour);
      if (label && cleaned) classColours[label] = cleaned;
    }
  }

  const taskColours: Record<string, string> = {};
  if (record.taskColours && typeof record.taskColours === "object") {
    for (const [key, colour] of Object.entries(
      record.taskColours as Record<string, unknown>,
    ).slice(0, 500)) {
      // Task ids are numbers, so anything else in storage is dropped.
      const cleaned = cleanColour(colour);
      if (/^\d+$/.test(key.trim()) && cleaned) {
        taskColours[key.trim()] = cleaned;
      }
    }
  }

  // File badge colours are keyed by a type group ("document") or by one
  // extension ("psd"), so only short lowercase words are kept.
  const fileTypeColours: Record<string, string> = {};
  if (record.fileTypeColours && typeof record.fileTypeColours === "object") {
    for (const [key, colour] of Object.entries(
      record.fileTypeColours as Record<string, unknown>,
    ).slice(0, 200)) {
      const label = key.trim().toLowerCase().replace(/^\./, "");
      const cleaned = cleanColour(colour);
      if (/^(?:7z|[a-z][a-z0-9]{0,11})$/.test(label) && cleaned) {
        fileTypeColours[label] = cleaned;
      }
    }
  }

  const background = isBackground(record.background) ? record.background : "";
  const backgroundImage = cleanBackgroundImage(record.backgroundImage);
  const theme = isTheme(record.theme) ? record.theme : "";
  // A background needs plain panels underneath, so colour and advanced
  // themes cannot stay selected alongside one.
  const usableTheme =
    (background || backgroundImage) && !isBasicTheme(theme) ? "" : theme;

  return {
    displayName:
      typeof record.displayName === "string"
        ? record.displayName.trim().slice(0, 60)
        : "",
    avatarColour: cleanColour(record.avatarColour),
    avatarImage: cleanAvatarImage(record.avatarImage),
    useDaymapPhoto: record.useDaymapPhoto !== false,
    theme: usableTheme,
    customTheme: cleanCustomTheme(record.customTheme),
    background,
    backgroundImage,
    backgroundFull: record.backgroundFull === true,
    backgroundDim: cleanNumber(record.backgroundDim, 0, 90, 55),
    backgroundBlur: cleanNumber(record.backgroundBlur, 0, 40, 0),
    backgroundFit: oneOf(record.backgroundFit, FIT_OPTIONS, "cover"),
    accent: cleanColour(record.accent),
    gradientPresets: cleanGradientPresets(record.gradientPresets),
    density: oneOf(record.density, DENSITY_OPTIONS, "comfortable"),
    textSize: oneOf(record.textSize, TEXT_SIZE_OPTIONS, "medium"),
    font: oneOf(record.font, FONT_OPTIONS, "system"),
    reduceMotion: record.reduceMotion === true,
    reduceTransparency: record.reduceTransparency === true,
    sidebarCollapsed: record.sidebarCollapsed === true,
    hiddenSections: cleanMainSections(record.hiddenSections),
    sectionOrder: cleanSectionOrder(record.sectionOrder),
    defaultSection: oneOf(record.defaultSection, SECTION_OPTIONS, "overview"),
    showBadges: record.showBadges !== false,
    overviewStats: cleanOverviewStats(record.overviewStats),
    timetableSaveView: record.timetableSaveView === true,
    timetableView: oneOf(record.timetableView, TIMETABLE_VIEW_OPTIONS, "day"),
    taskSaveView: record.taskSaveView === true,
    taskFilter: oneOf(record.taskFilter, TASK_FILTER_OPTIONS, "upcoming"),
    taskSort: oneOf(record.taskSort, TASK_SORT_OPTIONS, "due"),
    taskGrouping: oneOf(record.taskGrouping, TASK_GROUP_OPTIONS, "date"),
    messagePreview: oneOf(record.messagePreview, MESSAGE_PREVIEW_OPTIONS, "full"),
    updateAlerts: record.updateAlerts === true,
    classNames: cleanTextMap(record.classNames, 300, 40),
    classIcons: cleanTextMap(record.classIcons, 300, 8),
    teacherNames: cleanTextMap(record.teacherNames, 300, 40),
    senderColours,
    classColours,
    taskColours,
    fileTypeColours,
  };
}

export function loadLocalProfile(
  user?: DaymapUser | null,
  demo = false,
): LocalProfile {
  if (demo) return emptyLocalProfile();
  const key = profileKey(user);
  if (!key) return emptyLocalProfile();
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? sanitizeLocalProfile(JSON.parse(raw)) : emptyLocalProfile();
  } catch {
    // Unreadable or unavailable storage just means no local profile.
    return emptyLocalProfile();
  }
}

export function saveLocalProfile(
  user: DaymapUser | null | undefined,
  demo: boolean,
  profile: LocalProfile,
): void {
  // The preview uses invented accounts that change each launch, so its edits
  // stay in memory rather than being saved against a throwaway key.
  if (demo) return;
  const key = profileKey(user);
  if (!key) return;
  try {
    localStorage.setItem(
      STORAGE_PREFIX + key,
      JSON.stringify(sanitizeLocalProfile(profile)),
    );
  } catch {
    // Storage may be unavailable; the current session still shows the change.
  }
}

/// The appearance shared by Daymap and Canvas on this device. Canvas often
/// runs without a Daymap session on the phone, so the shared theme cannot
/// depend on one being signed in. Daymap keeps a copy here as it loads and
/// changes, and an older per-account profile is migrated on first read.
const SHARED_APPEARANCE_KEY = "daymap.sharedAppearance.v1";

export function loadSharedAppearance(): LocalProfile {
  try {
    const raw = localStorage.getItem(SHARED_APPEARANCE_KEY);
    if (raw) return sanitizeLocalProfile(JSON.parse(raw));
    // No shared copy yet: take the first saved Daymap profile (never a Canvas
    // one, which starts with "canvas:") so an existing look is kept.
    let fallback: LocalProfile | null = null;
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      const account = key.slice(STORAGE_PREFIX.length);
      if (account.startsWith("canvas:")) continue;
      const saved = localStorage.getItem(key);
      if (!saved) continue;
      fallback = sanitizeLocalProfile(JSON.parse(saved));
      break;
    }
    const profile = fallback ?? emptyLocalProfile();
    saveSharedAppearance(profile);
    return profile;
  } catch {
    return emptyLocalProfile();
  }
}

export function saveSharedAppearance(profile: LocalProfile): void {
  try {
    localStorage.setItem(
      SHARED_APPEARANCE_KEY,
      JSON.stringify(sanitizeLocalProfile(profile)),
    );
  } catch {
    // Storage may be unavailable; the current session still shows the change.
  }
}

/// Canvas shares the Daymap appearance profile by default. The switch is kept
/// beside the Canvas account's own profile so either portal can still load
/// without the other, and turning it on leaves Daymap untouched.
const CANVAS_SEPARATE_PREFIX = "daymap.canvasAppearanceSeparate.v1:";

export function loadCanvasAppearanceSeparate(
  user?: DaymapUser | null,
): boolean {
  const key = profileKey(user);
  if (!key) return false;
  try {
    return localStorage.getItem(CANVAS_SEPARATE_PREFIX + key) === "true";
  } catch {
    return false;
  }
}

export function saveCanvasAppearanceSeparate(
  user: DaymapUser | null | undefined,
  separate: boolean,
): void {
  const key = profileKey(user);
  if (!key) return;
  try {
    if (separate) localStorage.setItem(CANVAS_SEPARATE_PREFIX + key, "true");
    else localStorage.removeItem(CANVAS_SEPARATE_PREFIX + key);
  } catch {
    // Storage may be unavailable; the current session still shows the choice.
  }
}

/// Canvas's own appearance, used only when "Separate Canvas appearance" is on.
/// It lives at device level so paired devices can carry it and either portal
/// can apply it without a session for the other. Older builds kept it under a
/// per-account key, which is read once as a fallback.
export interface CanvasAppearanceConfig {
  separate: boolean;
  profile: LocalProfile;
}

const CANVAS_APPEARANCE_KEY = "daymap.canvasAppearance.v1";
const CANVAS_SEPARATE_KEY = "daymap.canvasAppearanceSeparate.v1";
const LEGACY_CANVAS_SEPARATE_PREFIX = "daymap.canvasAppearanceSeparate.v1:";

export function loadCanvasSeparateFlag(): boolean {
  try {
    const raw = localStorage.getItem(CANVAS_SEPARATE_KEY);
    if (raw !== null) return raw === "true";
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(LEGACY_CANVAS_SEPARATE_PREFIX)) continue;
      if (localStorage.getItem(key) === "true") return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function saveCanvasSeparateFlag(separate: boolean): void {
  try {
    if (separate) localStorage.setItem(CANVAS_SEPARATE_KEY, "true");
    else localStorage.removeItem(CANVAS_SEPARATE_KEY);
  } catch {
    // Storage may be unavailable; the current session still shows the choice.
  }
}

export function loadCanvasSeparateAppearance(): LocalProfile {
  try {
    const raw = localStorage.getItem(CANVAS_APPEARANCE_KEY);
    if (raw) return sanitizeLocalProfile(JSON.parse(raw));
    // Fallback: the first saved Canvas profile from an older build.
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      if (!key.slice(STORAGE_PREFIX.length).startsWith("canvas:")) continue;
      const saved = localStorage.getItem(key);
      if (!saved) continue;
      return sanitizeLocalProfile(JSON.parse(saved));
    }
    return emptyLocalProfile();
  } catch {
    return emptyLocalProfile();
  }
}

export function saveCanvasSeparateAppearance(profile: LocalProfile): void {
  try {
    localStorage.setItem(
      CANVAS_APPEARANCE_KEY,
      JSON.stringify(sanitizeLocalProfile(profile)),
    );
  } catch {
    // Storage may be unavailable; the current session still shows the change.
  }
}

export function loadCanvasConfig(): CanvasAppearanceConfig {
  return {
    separate: loadCanvasSeparateFlag(),
    profile: loadCanvasSeparateAppearance(),
  };
}

export function saveCanvasConfig(config: CanvasAppearanceConfig): void {
  saveCanvasSeparateFlag(config.separate);
  saveCanvasSeparateAppearance(config.profile);
}

/// The version already announced on this device, so a release is only brought
/// up once. An empty string means nothing has been announced yet.
export function loadAlertedVersion(
  user?: DaymapUser | null,
  demo = false,
): string {
  if (demo) return "";
  const key = profileKey(user);
  if (!key) return "";
  try {
    return (localStorage.getItem(ALERT_PREFIX + key) ?? "").trim();
  } catch {
    // Unreadable storage just means nothing was announced yet.
    return "";
  }
}

export function saveAlertedVersion(
  user: DaymapUser | null | undefined,
  demo: boolean,
  version: string,
): void {
  if (demo) return;
  const key = profileKey(user);
  if (!key) return;
  try {
    if (version.trim()) {
      localStorage.setItem(ALERT_PREFIX + key, version.trim().slice(0, 40));
    } else {
      localStorage.removeItem(ALERT_PREFIX + key);
    }
  } catch {
    // Storage may be unavailable; the session still behaves the same way.
  }
}

/// The name to show for the signed-in user, preferring the local override.
export function localDisplayName(
  user: DaymapUser | null | undefined,
  profile: LocalProfile,
): string {
  return profile.displayName.trim() || displayName(user);
}

/// The picture to show for the account: a picture chosen on this device first,
/// then the school's own picture when that is switched on. Empty means the
/// initials stand in, on whatever colour is set.
export function avatarSource(
  profile: LocalProfile,
  daymapPhoto?: string | null,
): string {
  if (profile.avatarImage) return profile.avatarImage;
  if (profile.useDaymapPhoto && daymapPhoto) return daymapPhoto;
  return "";
}

export function localInitials(
  user: DaymapUser | null | undefined,
  profile: LocalProfile,
): string {
  const words = localDisplayName(user, profile)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  return (
    words.map((word) => word[0]?.toUpperCase() ?? "").join("") || "DM"
  );
}

/// Words in a person's name, ignoring punctuation and case. Daymap's message
/// `SenderName` is free text, so it can be "Kasana, Ushio", "KASANA, Ushio
/// (Mr)" or include a middle name; comparing words finds the same person where
/// an exact string comparison does not. Single letters are dropped so initials
/// cannot match on their own.
function nameWords(value?: string | null): string[] {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .map((word) => word.trim())
    .filter((word) => word.length > 1);
}

/// Whether a message sender is the signed-in account. Daymap returns the
/// sender's name as text with no contact id, so the account's own name is
/// matched by words: the sender must carry the account's surname and at least
/// one of its first names, in any order.
export function isOwnSenderName(
  user: DaymapUser | null | undefined,
  name?: string | null,
): boolean {
  const senderWords = new Set(nameWords(name));
  if (senderWords.size === 0) return false;

  const firstWords = nameWords(user?.firstname);
  const surnameWords = nameWords(user?.surname);
  const surnameMatch =
    surnameWords.length > 0 &&
    surnameWords.every((word) => senderWords.has(word));
  const firstMatch = firstWords.some((word) => senderWords.has(word));
  if (surnameMatch && firstMatch) return true;

  const sender = senderKey(name);
  // Accounts without separate first and last names fall back to their sign-in
  // name, which may be an email address like "ushio.kasana@school".
  if (firstWords.length === 0 && surnameWords.length === 0) {
    const username = senderKey(user?.username);
    if (username && (sender === username || sender.includes(username))) {
      return true;
    }
    const localWords = nameWords(user?.username?.split("@")[0]);
    if (
      localWords.length > 1 &&
      localWords.every((word) => senderWords.has(word))
    ) {
      return true;
    }
  }
  const full = senderKey(displayName(user));
  return Boolean(full) && sender === full;
}

/// The name to show for a message sender. When the message was sent by the
/// signed-in user, the local display name replaces the name Daymap returned;
/// otherwise a renamed teacher or sender is used. Colours stay keyed to the
/// original Daymap name so they still match later messages.
export function senderDisplayName(
  user: DaymapUser | null | undefined,
  profile: LocalProfile | null | undefined,
  name?: string | null,
): string {
  const fallback = name?.trim() || "Daymap";
  if (!name) return fallback;
  if (isOwnSenderName(user, name)) {
    const custom = profile?.displayName.trim();
    if (custom) return custom;
  }
  return localNameFor(profile, name) || fallback;
}

/// The colour tagged on a sender, or an empty string when untagged.
export function senderColour(
  profile: LocalProfile,
  name?: string | null,
): string {
  const colours = profile.senderColours ?? {};
  const key = senderKey(name);
  const direct = key ? colours[key] : "";
  if (direct) return direct;
  const matched = matchingNameKey(Object.keys(colours), name);
  return matched ? colours[matched] ?? "" : "";
}

/// Returns a copy of the profile with one sender's colour set, or removed when
/// `colour` is empty.
export function withSenderColour(
  profile: LocalProfile,
  name: string | null | undefined,
  colour: string,
): LocalProfile {
  let key = senderKey(name);
  if (!key) return profile;
  const senderColours = { ...(profile.senderColours ?? {}) };
  const matched = matchingNameKey(Object.keys(senderColours), name);
  if (!senderColours[key] && matched) key = matched;
  if (colour) senderColours[key] = colour;
  else delete senderColours[key];
  return { ...profile, senderColours };
}

/// The colour used for a class: a local override when one matches either the
/// code or the name, otherwise the stable tint Daymap's class names already
/// produced.
export function classTintFor(
  profile: LocalProfile,
  className?: string | null,
  classCode?: string | null,
): string {
  for (const value of [classCode, className]) {
    const key = classKey(value);
    const colour = key ? profile.classColours?.[key] : "";
    if (colour) return colour;
  }
  return classTint(className?.trim() || classCode?.trim() || "");
}

/// The colour used for a task's stripe and class pill: a per-assignment
/// override first, then the class colour.
export function taskTint(
  profile: LocalProfile,
  task: Pick<AssessmentTask, "id" | "className" | "classCode">,
): string {
  return (
    profile.taskColours?.[String(task.id)] ??
    classTintFor(profile, task.className, task.classCode)
  );
}

/// Sets a colour against every label a class is known by, so a class listed by
/// name is also matched when a view only has its code. Passing an empty colour
/// removes the override.
export function withClassColour(
  profile: LocalProfile,
  labels: Array<string | null | undefined>,
  colour: string,
): LocalProfile {
  const keys = [
    ...new Set(labels.map(classKey).filter((key) => key.length > 0)),
  ];
  if (keys.length === 0) return profile;
  const classColours = { ...(profile.classColours ?? {}) };
  for (const key of keys) {
    if (colour) classColours[key] = colour;
    else delete classColours[key];
  }
  return { ...profile, classColours };
}

/// Sets or clears one assignment's colour.
export function withTaskColour(
  profile: LocalProfile,
  taskId: number,
  colour: string,
): LocalProfile {
  const key = String(taskId);
  const taskColours = { ...(profile.taskColours ?? {}) };
  if (colour) taskColours[key] = colour;
  else delete taskColours[key];
  return { ...profile, taskColours };
}

/// The name to show for a class: the local label when one is set, otherwise
/// the name or code Daymap returned. Lookups try both so a class listed only
/// by code still uses a label set from its name.
export function classNameFor(
  profile: LocalProfile,
  className?: string | null,
  classCode?: string | null,
): string {
  for (const value of [className, classCode]) {
    const key = classKey(value);
    const label = key ? profile.classNames?.[key]?.trim() : "";
    if (label) return label;
  }
  return className?.trim() || classCode?.trim() || "";
}

/// A short emoji or letter shown beside a class name, when the user set one.
export function classIconFor(
  profile: LocalProfile,
  className?: string | null,
  classCode?: string | null,
): string {
  for (const value of [className, classCode]) {
    const key = classKey(value);
    const icon = key ? profile.classIcons?.[key]?.trim() : "";
    if (icon) return icon;
  }
  return "";
}

/// A person's saved local name, or an empty string when they have none. The
/// exact spelling is checked first, then the same person under another spelling
/// (a message's "Kit TANAKA" finds a rename saved for "K. Tanaka").
export function localNameFor(
  profile: LocalProfile | null | undefined,
  name?: string | null,
): string {
  const names = profile?.teacherNames ?? {};
  const key = senderKey(name);
  const direct = key ? names[key]?.trim() : "";
  if (direct) return direct;
  const matched = matchingNameKey(Object.keys(names), name);
  return matched ? names[matched]?.trim() ?? "" : "";
}

/// The name to show for a teacher, preferring the local rename.
export function teacherDisplayName(
  profile: LocalProfile,
  name?: string | null,
): string {
  return localNameFor(profile, name) || name?.trim() || "";
}

/// Sets or clears a local label against every name a class is known by.
export function withClassLabel(
  profile: LocalProfile,
  labels: Array<string | null | undefined>,
  value: string,
): LocalProfile {
  const keys = [
    ...new Set(labels.map(classKey).filter((key) => key.length > 0)),
  ];
  if (keys.length === 0) return profile;
  const classNames = { ...(profile.classNames ?? {}) };
  for (const key of keys) {
    if (value.trim()) classNames[key] = value.trim().slice(0, 40);
    else delete classNames[key];
  }
  return { ...profile, classNames };
}

/// Sets or clears the icon shown beside a class's name.
export function withClassIcon(
  profile: LocalProfile,
  labels: Array<string | null | undefined>,
  value: string,
): LocalProfile {
  const keys = [
    ...new Set(labels.map(classKey).filter((key) => key.length > 0)),
  ];
  if (keys.length === 0) return profile;
  const classIcons = { ...(profile.classIcons ?? {}) };
  for (const key of keys) {
    if (value.trim()) classIcons[key] = value.trim().slice(0, 8);
    else delete classIcons[key];
  }
  return { ...profile, classIcons };
}

/// Sets or clears a teacher's local name. Passing the original name back
/// removes the override.
export function withTeacherName(
  profile: LocalProfile,
  name: string | null | undefined,
  value: string,
  original?: string | null,
): LocalProfile {
  let key = senderKey(name);
  if (!key) return profile;
  const teacherNames = { ...(profile.teacherNames ?? {}) };
  const matched = matchingNameKey(Object.keys(teacherNames), name);
  if (!teacherNames[key] && matched) key = matched;
  const next = value.trim().slice(0, 40);
  if (next && senderKey(next) !== senderKey(original ?? name)) {
    teacherNames[key] = next;
  } else {
    delete teacherNames[key];
  }
  return { ...profile, teacherNames };
}
