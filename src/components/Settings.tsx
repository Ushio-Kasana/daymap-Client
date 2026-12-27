import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { errorText, invoke, isTauri, listen } from "../api";
import {
  cancelShare,
  exportConfig,
  parseConfig,
  receiveConfig,
  sendConfig,
  type ReceivedConfig,
} from "../configShare";
import { canvasKey, type AccountsState } from "../accounts";
import {
  beginPairing,
  cancelPairing,
  forgetPair,
  joinPairing,
  nudgeSync,
  pairStatus,
  syncAccountsNow as requestAccountsSync,
  type PairedDevice,
  type PairSession,
  type PairStatus,
} from "../pairing";
import { displayName, schoolLabel } from "../dates";
import { Icon, type IconName } from "../icons";
import {
  MAIN_SECTIONS,
  OVERVIEW_STAT_OPTIONS,
  avatarSource,
  classKey,
  emptyLocalProfile,
  isDefaultLocalProfile,
  localDisplayName,
  localInitials,
  localNameFor,
  samePersonName,
  saveCanvasConfig,
  senderColour,
  senderDisplayName,
  senderKey,
  withClassColour,
  withClassIcon,
  withClassLabel,
  withSenderColour,
  withTeacherName,
} from "../localProfile";
import type {
  AssessmentTask,
  CacheSettings,
  DaymapMessage,
  DaymapUser,
  DiaryItem,
  LocalProfile,
  MainSection,
  MessagePerson,
  OverviewStat,
  OverdueSettings,
  Section,
} from "../types";
import {
  BACKGROUND_OPTIONS,
  BASIC_THEME_PREVIEWS,
  CUSTOM_THEME_DEFAULTS,
  CUSTOM_THEME_ID,
  CUSTOM_THEME_MAX_COLOURS,
  CUSTOM_THEME_MIN_COLOURS,
  THEME_OPTIONS,
  activeGradient,
  customThemeBase,
  customThemeGradient,
  gradientPresetId,
  gradientThemeId,
  isGradientTheme,
  themeName,
  type CustomTheme,
} from "../appearance";
import { readBackgroundImage, readProfilePhoto } from "../profilePhoto";
import { formatDateTime, formatNumber, t, useLanguage } from "../i18n";
import { installHint, type UpdaterController } from "../updater";
import { useNarrowScreen } from "../useNarrowScreen";
import { ColourSwatches } from "./ColourSwatches";
import { LanguagePicker } from "./LanguagePicker";
import { FileTypePill } from "./FileTypeBadge";
import {
  FILE_TYPE_GROUPS,
  FILE_TYPE_PREVIEW_NAMES,
  customFileExtensions,
  fileTypeFor,
  normalizeExtension,
  withFileTypeColour,
} from "../fileTypes";

interface CacheUsage {
  totalBytes: number;
  dataBytes: number;
  fileBytes: number;
  fileCount: number;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024 * 1024) {
    return `${formatNumber(bytes / (1024 * 1024 * 1024), {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${formatNumber(bytes / (1024 * 1024), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} MB`;
  }
  if (bytes >= 1024) {
    return `${formatNumber(Math.max(1, Math.round(bytes / 1024)))} KB`;
  }
  return `${formatNumber(bytes)} B`;
}

const SECTION_META: Record<MainSection, { label: string; icon: IconName }> = {
  overview: { label: "Overview", icon: "overview" },
  tasks: { label: "Tasks", icon: "tasks" },
  messages: { label: "Messages", icon: "messages" },
  notices: { label: "Notices", icon: "notices" },
  timetable: { label: "Timetable", icon: "timetable" },
};

const OVERVIEW_STAT_LABELS: Record<OverviewStat, string> = {
  dueSoon: "Due soon",
  overdue: "Overdue",
  unread: "Unread",
  notices: "Notices",
};

const OVERVIEW_STAT_COPY: Record<OverviewStat, string> = {
  dueSoon: "Tasks due in the next seven days.",
  overdue: "Tasks Daymap lists as overdue.",
  unread: "Messages you have not opened yet.",
  notices: "School bulletins and announcements.",
};

/// What a configuration actually carries, so applying one says which names and
/// colours arrived instead of leaving a missing set to be noticed later.
function configParts({ profile, settings }: Omit<ReceivedConfig, "from">): string[] {
  const count = (value?: Record<string, string>) => Object.keys(value ?? {}).length;
  const classes = count(profile.classNames);
  const icons = count(profile.classIcons);
  const teachers = count(profile.teacherNames);
  const colours = count(profile.classColours) + count(profile.senderColours);
  const muted = settings?.mutedClasses.length ?? 0;
  const notOverdue = settings?.notOverdueTaskIds.length ?? 0;
  return [
    classes ? t("{count} class name", { count: classes }) : "",
    icons ? t("{count} icon", { count: icons }) : "",
    teachers ? t("{count} teacher name", { count: teachers }) : "",
    colours ? t("{count} colour", { count: colours }) : "",
    muted ? t("{count} muted class", { count: muted }) : "",
    notOverdue ? t("{count} task marked not overdue", { count: notOverdue }) : "",
  ].filter((part) => part.length > 0);
}

function configSummary(contents: Omit<ReceivedConfig, "from">): string {
  const parts = configParts(contents);
  return parts.length > 0 ? `: ${parts.join(", ")}` : "";
}

function configContents(contents: Omit<ReceivedConfig, "from">): string {
  const parts = configParts(contents);
  return parts.length > 0
    ? t("It carries {parts}.", { parts: parts.join(", ") })
    : t("It carries no names, colours or overdue rules.");
}

/// When the two devices last exchanged a configuration, in words.
function syncLabel(at: number): string {
  const minutes = Math.max(0, Math.round((Date.now() - at) / 60_000));
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{minutes} min ago", { minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("{hours} h ago", { hours });
  return formatDateTime(new Date(at), { day: "numeric", month: "short", year: "numeric" });
}

const START_PAGES: Array<{ id: Section; label: string }> = [
  ...MAIN_SECTIONS.map((id) => ({ id, label: SECTION_META[id].label })),
  { id: "appearance", label: "Appearance" },
  { id: "settings", label: "Settings" },
];

interface SettingsProps {
  /// Settings shows the account and app controls; appearance holds the local
  /// profile, colours, themes and backgrounds.
  mode?: "settings" | "appearance";
  /// On a phone Appearance lives inside Settings, so the page offers a switch
  /// between the two halves instead of a separate tab.
  onMode?: (mode: "settings" | "appearance") => void;
  /// Canvas reuses the Appearance cards with its own courses, conversations
  /// and accounts, and hides the Daymap-only fields.
  portal?: "daymap" | "canvas";
  /// Present in Canvas Appearance: theme and colours are shared with Daymap
  /// unless the user turns on a separate Canvas appearance.
  appearanceSharing?: {
    separate: boolean;
    canShare: boolean;
    preview: boolean;
    onChange: (separate: boolean) => void;
  };
  user: DaymapUser;
  demo: boolean;
  refreshMinutes: number;
  onRefreshMinutesChange: (minutes: number) => void;
  onOpenDaymap: () => void;
  onSignOut: () => void;
  /// Set when a Canvas account is connected too, so a phone can reach it
  /// without the sidebar footer (which the phone layout hides).
  onSwitchPortal?: () => void;
  /// Canvas account details for the profile card when this is the Canvas portal.
  canvasAccount?: { instance: string; userId: string; name: string } | null;
  /// True while the account on screen is a guest session that saves nothing.
  guest?: boolean;
  /// Saved accounts on both portals, with the controls to switch or remove one.
  accounts: AccountsState;
  onSwitchAccount?: (portal: "daymap" | "canvas", id: string) => Promise<void>;
  onRemoveAccount?: (portal: "daymap" | "canvas", id: string) => Promise<void>;
  onAddAccount?: (portal: "daymap" | "canvas") => void;
  onSignInAccount?: (portal: "daymap" | "canvas", id: string) => void;
  onToggleBiometric?: (
    portal: "daymap" | "canvas",
    id: string,
    enabled: boolean,
  ) => Promise<void>;
  /// Called after a shared configuration is applied so the portal can re-read
  /// the Canvas appearance and sharing flag.
  onSharedConfigApplied?: () => void;
  updater: UpdaterController;
  tasks: AssessmentTask[];
  overdueSettings: OverdueSettings;
  onOverdueSettingsChange: (settings: OverdueSettings) => void;
  overdueSettingsError: string | null;
  localProfile: LocalProfile;
  onLocalProfileChange: (profile: LocalProfile) => void;
  messages: DaymapMessage[];
  diary: DiaryItem[];
  /// The school picture the shell loaded for this account, if it managed to.
  daymapPhoto?: string;
  photoStatus?: "idle" | "loading" | "ready" | "missing";
  onRefreshPhoto?: () => void;
}

export function Settings({
  mode = "settings",
  onMode,
  portal = "daymap",
  appearanceSharing,
  user,
  demo,
  refreshMinutes,
  onRefreshMinutesChange,
  onOpenDaymap,
  onSignOut,
  onSwitchPortal,
  canvasAccount = null,
  guest = false,
  accounts,
  onSwitchAccount,
  onRemoveAccount,
  onAddAccount,
  onSignInAccount,
  onToggleBiometric,
  onSharedConfigApplied,
  updater,
  tasks,
  overdueSettings,
  onOverdueSettingsChange,
  overdueSettingsError,
  localProfile,
  onLocalProfileChange,
  messages,
  diary,
  daymapPhoto = "",
  photoStatus = "idle",
  onRefreshPhoto,
}: SettingsProps) {
  // A picture chosen on this device wins; otherwise the school's picture is
  // used while it is switched on.
  const accountPhoto = avatarSource(localProfile, daymapPhoto);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);
  const [cacheError, setCacheError] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [clearAllError, setClearAllError] = useState<string | null>(null);
  const [touchIdEnabled, setTouchIdEnabled] = useState(true);
  const [touchIdBusy, setTouchIdBusy] = useState(false);
  const [touchIdError, setTouchIdError] = useState<string | null>(null);
  const [cacheSettings, setCacheSettings] = useState<CacheSettings>({
    content: true,
    contacts: false,
    files: true,
  });
  const [cacheSettingsBusy, setCacheSettingsBusy] = useState(false);
  const [cacheSettingsError, setCacheSettingsError] = useState<string | null>(null);
  const [cacheUsage, setCacheUsage] = useState<CacheUsage | null>(null);
  const refreshCacheUsage = () => {
    void invoke<CacheUsage>("cache_storage_usage")
      .then(setCacheUsage)
      .catch(() => {
        // The size simply stays as it was if it cannot be read.
      });
  };
  const [classInput, setClassInput] = useState("");
  const [nameDraft, setNameDraft] = useState(localProfile.displayName);
  const photoInput = useRef<HTMLInputElement>(null);
  const backgroundInput = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  // The biometric the device actually has, so the unlock switch says Face ID on
  // an iPhone and Touch ID on a Mac.
  const [biometry, setBiometry] = useState<"face" | "touch" | "other">("other");
  const [shareBusy, setShareBusy] = useState<"send" | "receive" | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<ReceivedConfig | null>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const [pairedDevices, setPairedDevices] = useState<PairedDevice[]>([]);
  const [thisDeviceName, setThisDeviceName] = useState("this device");
  const [pairSession, setPairSession] = useState<PairSession | null>(null);
  const [pairEntryOpen, setPairEntryOpen] = useState(false);
  const [pairCodeInput, setPairCodeInput] = useState("");
  const [pairBusy, setPairBusy] = useState<"host" | "join" | null>(null);
  const [pairError, setPairError] = useState<string | null>(null);
  const [pairNotice, setPairNotice] = useState<string | null>(null);
  const [accountsSyncing, setAccountsSyncing] = useState(false);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const [accountsBusy, setAccountsBusy] = useState(false);
  const appearance = mode === "appearance";
  const canvasPortal = portal === "canvas";
  const narrow = useNarrowScreen();
  const language = useLanguage();
  const backgroundActive = Boolean(
    localProfile.background || localProfile.backgroundImage,
  );
  const basicThemes = THEME_OPTIONS.filter((option) => !option.colour);
  const colourThemes = THEME_OPTIONS.filter((option) => option.colour);
  const gradientTheme = isGradientTheme(localProfile.theme);
  const activePresetId = gradientPresetId(localProfile.theme);
  // The editor always works on the gradient the current theme paints, so a
  // saved gradient is edited in place and "Advanced" edits the working copy.
  const customTheme = activeGradient(
    localProfile.theme,
    localProfile.customTheme,
    localProfile.gradientPresets,
  );
  const [presetName, setPresetName] = useState("");
  const [fileExtensionDraft, setFileExtensionDraft] = useState("");
  const customExtensions = customFileExtensions(localProfile);
  const customFileColours = Object.keys(localProfile.fileTypeColours ?? {}).length;
  const addFileExtension = () => {
    const extension = normalizeExtension(fileExtensionDraft);
    setFileExtensionDraft("");
    if (!extension) return;
    // Anything already in a group is coloured with that group's row.
    if (FILE_TYPE_GROUPS.some((group) => group.extensions.includes(extension))) return;
    onLocalProfileChange(
      withFileTypeColour(
        localProfile,
        extension,
        fileTypeFor(localProfile, `file.${extension}`).colour,
      ),
    );
  };
  const updateGradient = (next: CustomTheme) => {
    if (activePresetId) {
      onLocalProfileChange({
        ...localProfile,
        gradientPresets: localProfile.gradientPresets.map((preset) =>
          preset.id === activePresetId ? { ...preset, theme: next } : preset,
        ),
      });
      return;
    }
    onLocalProfileChange({
      ...localProfile,
      theme: CUSTOM_THEME_ID,
      customTheme: next,
    });
  };
  const setCustomTheme = (patch: Partial<CustomTheme>) =>
    updateGradient({ ...customTheme, ...patch });
  const setCustomStop = (
    index: number,
    patch: Partial<CustomTheme["colours"][number]>,
  ) =>
    setCustomTheme({
      colours: customTheme.colours.map((stop, position) =>
        position === index ? { ...stop, ...patch } : stop,
      ),
    });
  const saveGradientPreset = () => {
    const name =
      presetName.trim() ||
      t("Gradient {number}", { number: localProfile.gradientPresets.length + 1 });
    const id = `g${Date.now().toString(36)}`;
    onLocalProfileChange({
      ...localProfile,
      gradientPresets: [
        ...localProfile.gradientPresets,
        { id, name, theme: customTheme },
      ],
      theme: gradientThemeId(id),
    });
    setPresetName("");
  };
  const deleteGradientPreset = (id: string) => {
    onLocalProfileChange({
      ...localProfile,
      gradientPresets: localProfile.gradientPresets.filter(
        (preset) => preset.id !== id,
      ),
      theme:
        localProfile.theme === gradientThemeId(id)
          ? CUSTOM_THEME_ID
          : localProfile.theme,
    });
  };
  const moveSection = (id: MainSection, direction: -1 | 1) => {
    const order = [...localProfile.sectionOrder];
    const index = order.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    onLocalProfileChange({ ...localProfile, sectionOrder: order });
  };
  const toggleSection = (id: MainSection) => {
    const hiddenSections = localProfile.hiddenSections.includes(id)
      ? localProfile.hiddenSections.filter((section) => section !== id)
      : [...localProfile.hiddenSections, id];
    const preferred = localProfile.defaultSection;
    const preferredHidden =
      preferred !== "appearance" &&
      preferred !== "settings" &&
      hiddenSections.includes(preferred);
    onLocalProfileChange({
      ...localProfile,
      hiddenSections,
      defaultSection: preferredHidden
        ? localProfile.sectionOrder.find(
            (section) => !hiddenSections.includes(section),
          ) ?? "overview"
        : preferred,
    });
  };
  // A background needs plain panels underneath, so choosing one falls back to
  // System when a colour or advanced theme was selected.
  const applyBackground = (background: string, image = "") => {
    const next: LocalProfile = {
      ...localProfile,
      background,
      backgroundImage: image,
    };
    if ((background || image) && !["", "light", "dark"].includes(next.theme)) {
      next.theme = "";
    }
    onLocalProfileChange(next);
  };
  const [contactQuery, setContactQuery] = useState("");
  const [contactResults, setContactResults] = useState<MessagePerson[]>([]);
  const [contactSearching, setContactSearching] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const available = updater.available;
  const active = updater.downloading || updater.opening;
  const percent = updater.progress?.percent ?? null;
  const actionLabel = updater.opening
    ? t("Opening installer…")
    : updater.downloading
      ? percent === null
        ? t("Downloading…")
        : t("Downloading {percent}%", { percent })
      : available?.downloadLabel ?? t("Download update");
  const installHelp = available
    ? installHint(updater.platform, Boolean(available.downloadName))
    : installHint(updater.platform);
  const showTouchId =
    (updater.platform === "macos" || updater.platform === "ios") &&
    isTauri() &&
    !demo;
  // Caching and sharing are device-wide, so both portals show the same cards
  // and changing one changes it for both.
  const showCaching = isTauri() && !demo;
  // A guest session never takes part in configuration sharing.
  const showSharing = isTauri() && !demo && !guest;
  // The account on screen for this portal, used by the Face ID/Touch ID switch.
  const portalActiveId = canvasPortal ? accounts.canvas.active : accounts.daymap.active;
  const activeBiometric = canvasPortal
    ? (accounts.canvas.accounts.find((entry) => canvasKey(entry) === portalActiveId)
        ?.biometric ?? true)
    : (accounts.daymap.accounts.find((entry) => entry.id === portalActiveId)
        ?.biometric ?? true);
  const daymapRows = accounts.daymap.accounts.map((entry) => ({
    id: entry.id,
    name: entry.name,
    detail: entry.detail,
    biometric: entry.biometric,
    active: entry.id === accounts.daymap.active,
    needsSignIn: entry.needsSignIn === true,
  }));
  const canvasRows = accounts.canvas.accounts.map((entry) => ({
    id: canvasKey(entry),
    name: entry.name,
    detail: `${entry.instance} · ID ${entry.userId}`,
    biometric: entry.biometric,
    active: canvasKey(entry) === accounts.canvas.active,
    needsSignIn: entry.needsSignIn === true,
  }));
  const runAccountAction = async (action: () => Promise<void>) => {
    if (accountsBusy) return;
    setAccountsBusy(true);
    setAccountsError(null);
    try {
      await action();
    } catch (cause) {
      setAccountsError(errorText(cause));
    } finally {
      setAccountsBusy(false);
    }
  };
  const biometricName =
    biometry === "face" ? "Face ID" : biometry === "touch" ? "Touch ID" : t("biometrics");
  const keychainName = updater.platform === "ios" ? "iPhone" : "macOS";
  const aboutPlatform =
    updater.platform === "ios"
      ? "iPhone"
      : updater.platform === "android"
        ? "Android"
        : updater.platform === "macos"
          ? "macOS"
          : updater.platform === "windows"
            ? "Windows"
            : updater.platform === "linux"
              ? "Linux"
              : "Desktop";
  const classOptions = useMemo(() => {
    const options = new Set<string>();
    for (const task of tasks) {
      for (const value of [task.className, task.classCode]) {
        const label = value?.trim();
        if (label) options.add(label);
      }
    }
    return [...options].sort((left, right) => left.localeCompare(right));
  }, [tasks]);
  const senderOptions = useMemo(() => {
    const seen = new Map<string, { name: string; original: string }>();
    for (const message of messages) {
      const name = (message.senderName ?? "").trim();
      const key = senderKey(name);
      // The label follows the local profile, but the key stays the Daymap
      // name so a rename and a colour still match messages from the same
      // person.
      if (key && !seen.has(key)) {
        seen.set(key, { name: senderDisplayName(user, localProfile, name), original: name });
      }
    }
    return [...seen.entries()]
      .map(([key, value]) => ({ key, name: value.name, original: value.original }))
      .sort((left, right) => left.name.localeCompare(right.name));
  }, [messages, user, localProfile]);
  const canSearchContacts = isTauri() && !demo && !canvasPortal;
  const teacherOptions = useMemo(() => {
    const teachers = new Map<
      string,
      { key: string; name: string; classes: Set<string> }
    >();
    for (const task of tasks) {
      const name = task.teacherName?.trim();
      const key = senderKey(name);
      if (!key) continue;
      const label = task.className?.trim() || task.classCode?.trim();
      const existing = teachers.get(key);
      if (existing) {
        if (label) existing.classes.add(label);
      } else {
        teachers.set(key, {
          key,
          name: name ?? "",
          classes: new Set(label ? [label] : []),
        });
      }
    }
    return [...teachers.values()]
      .map((teacher) => ({
        key: teacher.key,
        name: teacher.name,
        meta: [...teacher.classes].slice(0, 3).join(" · ")
          ? t("{subjects} teacher", {
              subjects: [...teacher.classes].slice(0, 3).join(" · "),
            })
          : t("Teacher"),
      }))
      .sort((left, right) => left.name.localeCompare(right.name));
  }, [tasks, language]);
  // A teacher who also sends messages is listed with their subject, so the
  // sender list below it does not repeat them. Daymap spells a name differently
  // per screen ("K. Tanaka" on a task, "Kit TANAKA" on a message), so the names
  // are compared by surname and first initial rather than by exact text.
  const messageSenderOptions = useMemo(() => {
    return senderOptions.filter(
      (sender) =>
        !teacherOptions.some((teacher) =>
          samePersonName(sender.original, teacher.name),
        ),
    );
  }, [senderOptions, teacherOptions]);
  useEffect(() => {
    const term = contactQuery.trim();
    setContactResults([]);
    setContactError(null);
    if (!canSearchContacts || term.length < 3) {
      setContactSearching(false);
      return;
    }
    let cancelled = false;
    setContactSearching(true);
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const found = await invoke<MessagePerson[]>("search_contacts", {
            term,
          });
          if (!cancelled) setContactResults(found);
        } catch (cause) {
          if (!cancelled) setContactError(errorText(cause));
        } finally {
          if (!cancelled) setContactSearching(false);
        }
      })();
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [canSearchContacts, contactQuery]);
  const classColourOptions = useMemo(() => {
    const classes = new Map<string, { key: string; name: string; labels: string[] }>();
    const add = (name?: string | null, code?: string | null) => {
      const labels = [name, code]
        .map((value) => value?.trim() ?? "")
        .filter(
          (label, index, all) =>
            label.length > 0 &&
            all.findIndex((item) => classKey(item) === classKey(label)) === index,
        );
      const key = classKey(labels[0]);
      if (!key) return;
      const existing = classes.get(key);
      if (existing) {
        for (const label of labels) {
          if (!existing.labels.some((item) => classKey(item) === classKey(label))) {
            existing.labels.push(label);
          }
        }
        return;
      }
      classes.set(key, { key, name: labels[0], labels });
    };
    for (const task of tasks) add(task.className, task.classCode);
    for (const lesson of diary) {
      // `calendar` is a placeholder like "Class Lessons" for most lessons, so
      // only the class name in the title identifies a class here.
      if (lesson.type === 2) add(lesson.title);
    }
    return [...classes.values()].sort((left, right) =>
      left.name.localeCompare(right.name),
    );
  }, [tasks, diary]);
  const classColourOf = (labels: string[]) =>
    labels
      .map((label) => localProfile.classColours?.[classKey(label)])
      .find(Boolean) ?? "";
  const accountName = localDisplayName(user, localProfile);
  const nameDirty = nameDraft.trim() !== localProfile.displayName.trim();
  const taggedSenders = Object.keys(localProfile.senderColours).length;
  const taggedClasses = classColourOptions.filter((entry) =>
    classColourOf(entry.labels),
  ).length;
  const taggedAssignments = Object.keys(localProfile.taskColours ?? {}).length;
  const hasLocalProfile = !isDefaultLocalProfile(localProfile);

  const saveDisplayName = () => {
    onLocalProfileChange({
      ...localProfile,
      displayName: nameDraft.trim().slice(0, 60),
    });
  };

  const setSenderColour = (name: string, colour: string) => {
    onLocalProfileChange(withSenderColour(localProfile, name, colour));
  };

  useEffect(() => {
    setNameDraft(localProfile.displayName);
  }, [localProfile.displayName]);

  const addMutedClass = () => {
    const value = classInput.trim();
    if (!value) return;
    const alreadyMuted = overdueSettings.mutedClasses.some(
      (existing) => existing.toLowerCase() === value.toLowerCase(),
    );
    if (!alreadyMuted) {
      onOverdueSettingsChange({
        ...overdueSettings,
        mutedClasses: [...overdueSettings.mutedClasses, value],
      });
    }
    setClassInput("");
  };

  const removeMutedClass = (value: string) => {
    onOverdueSettingsChange({
      ...overdueSettings,
      mutedClasses: overdueSettings.mutedClasses.filter((item) => item !== value),
    });
  };

  useEffect(() => {
    if (!showTouchId) return;
    let cancelled = false;
    void invoke<string>("biometry_kind")
      .then((kind) => {
        if (cancelled) return;
        setBiometry(kind === "face" ? "face" : kind === "touch" ? "touch" : "other");
      })
      .catch(() => {
        // Keep the neutral wording rather than guessing the biometric.
      });
    return () => {
      cancelled = true;
    };
  }, [showTouchId]);

  // A configuration arriving from another device is held here until the user
  // says Apply, so a stray announcement cannot overwrite their setup.
  useEffect(() => {
    if (!showSharing) return;
    let disposed = false;
    const unlisteners: Array<() => void> = [];
    void (async () => {
      const offReceived = await listen<{ payload: string; from: string }>(
        "config-share-received",
        (event) => {
          if (disposed) return;
          setShareBusy(null);
          try {
            const contents = parseConfig(event.payload.payload);
            setIncoming({ ...contents, from: event.payload.from });
            setShareStatus(
              t("Received a configuration from {from}.", { from: event.payload.from }),
            );
            setShareError(null);
          } catch (cause) {
            setShareStatus(null);
            setShareError(errorText(cause));
          }
        },
      );
      const offFailed = await listen<string>("config-share-failed", (event) => {
        if (disposed) return;
        setShareBusy(null);
        setShareStatus(null);
        setShareError(event.payload);
      });
      const offFinished = await listen("config-share-finished", () => {
        if (disposed) return;
        setShareBusy((busy) => (busy === "receive" ? null : busy));
      });
      unlisteners.push(offReceived, offFailed, offFinished);
    })();
    return () => {
      disposed = true;
      for (const off of unlisteners) off();
    };
  }, [showSharing]);

  // Pairing: the list of linked devices and the code handshake. The list is
  // refreshed whenever the backend reports a link, an unlink or a sync.
  useEffect(() => {
    if (!showSharing) return;
    let disposed = false;
    const unlisteners: Array<() => void> = [];
    const refresh = () => {
      void pairStatus()
        .then((status) => {
          if (disposed) return;
          setPairedDevices(status.pairs);
          setThisDeviceName(status.deviceName);
        })
        .catch(() => {
          // The list simply stays as it was.
        });
    };
    refresh();
    void (async () => {
      const offCompleted = await listen<PairedDevice>("pair-completed", (event) => {
        if (disposed) return;
        setPairSession(null);
        setPairBusy(null);
        setPairError(null);
        setPairNotice(
          t("{name} paired. Changes and account lists now follow between the two devices.", {
            name: event.payload.name,
          }),
        );
        refresh();
      });
      const offFailed = await listen<string>("pair-failed", (event) => {
        if (disposed) return;
        setPairSession(null);
        setPairBusy(null);
        setPairError(event.payload);
      });
      const offEnded = await listen("pair-session-ended", () => {
        if (disposed) return;
        setPairSession(null);
        setPairBusy((busy) => (busy === "host" ? null : busy));
      });
      const offChanged = await listen<PairStatus>("pair-changed", (event) => {
        if (disposed) return;
        setPairedDevices(event.payload.pairs);
        // Something arrived, so an earlier problem is no longer current.
        setPairError(null);
      });
      const offSyncFailed = await listen<string>("pair-sync-failed", (event) => {
        if (disposed) return;
        setPairError(event.payload);
      });
      const offAccounts = await listen<{ added: number; updated: number }>(
        "pair-accounts-received",
        (event) => {
          if (disposed) return;
          const parts: string[] = [];
          if (event.payload.added > 0) {
            parts.push(t("{count} new", { count: event.payload.added }));
          }
          if (event.payload.updated > 0) {
            parts.push(t("{count} updated", { count: event.payload.updated }));
          }
          if (parts.length > 0) {
            setPairNotice(t("Accounts synced: {parts}.", { parts: parts.join(", ") }));
          }
        },
      );
      unlisteners.push(
        offCompleted,
        offFailed,
        offEnded,
        offChanged,
        offSyncFailed,
        offAccounts,
      );
    })();
    return () => {
      disposed = true;
      for (const off of unlisteners) off();
    };
  }, [showSharing]);

  // Each saved account has its own biometric choice; the switch follows the
  // account this portal is showing.
  useEffect(() => {
    if (!showTouchId) return;
    setTouchIdEnabled(activeBiometric);
  }, [showTouchId, activeBiometric]);

  useEffect(() => {
    if (!showCaching) return;
    let cancelled = false;
    void invoke<CacheSettings>("load_cache_settings")
      .then((settings) => {
        if (!cancelled) setCacheSettings(settings);
      })
      .catch((cause) => {
        if (!cancelled) setCacheSettingsError(errorText(cause));
      });
    void invoke<CacheUsage>("cache_storage_usage")
      .then((usage) => {
        if (!cancelled) setCacheUsage(usage);
      })
      .catch(() => {
        // Showing the size is optional; the switches still work without it.
      });
    return () => {
      cancelled = true;
    };
  }, [showCaching]);

  const toggleTouchId = async () => {
    if (touchIdBusy) return;
    const next = !touchIdEnabled;
    setTouchIdEnabled(next);
    setTouchIdBusy(true);
    setTouchIdError(null);
    try {
      if (onToggleBiometric && portalActiveId) {
        await onToggleBiometric(portal, portalActiveId, next);
      } else {
        await invoke("set_touch_id_enabled", { enabled: next });
      }
    } catch (cause) {
      setTouchIdEnabled(!next);
      setTouchIdError(errorText(cause));
    } finally {
      setTouchIdBusy(false);
    }
  };

  const toggleCache = async (key: "content" | "contacts" | "files") => {
    if (cacheSettingsBusy) return;
    const next = { ...cacheSettings, [key]: !cacheSettings[key] };
    setCacheSettings(next);
    setCacheSettingsBusy(true);
    setCacheSettingsError(null);
    try {
      await invoke("save_cache_settings", { settings: next });
      refreshCacheUsage();
    } catch (cause) {
      setCacheSettings(cacheSettings);
      setCacheSettingsError(errorText(cause));
    } finally {
      setCacheSettingsBusy(false);
    }
  };

  const sendConfiguration = async () => {
    if (shareBusy) return;
    setShareBusy("send");
    setShareError(null);
    setShareStatus(t("Looking for another device on your Wi-Fi…"));
    try {
      const address = await sendConfig(localProfile, overdueSettings);
      setShareStatus(t("Configuration sent to {address}.", { address }));
    } catch (cause) {
      setShareStatus(null);
      setShareError(errorText(cause));
    } finally {
      setShareBusy(null);
    }
  };

  const receiveConfiguration = async () => {
    if (shareBusy) return;
    setShareBusy("receive");
    setShareError(null);
    setShareStatus(t("Listening for a device sending its configuration…"));
    try {
      await receiveConfig();
    } catch (cause) {
      setShareBusy(null);
      setShareStatus(null);
      setShareError(errorText(cause));
    }
  };

  const stopSharing = () => {
    void cancelShare().catch(() => {});
    setShareBusy(null);
    setShareStatus(null);
  };

  const showPairingCode = async () => {
    if (pairBusy) return;
    setPairBusy("host");
    setPairError(null);
    setPairNotice(null);
    try {
      setPairSession(await beginPairing());
      setPairBusy(null);
    } catch (cause) {
      setPairError(errorText(cause));
      setPairBusy(null);
    }
  };

  const stopPairingCode = () => {
    void cancelPairing().catch(() => {});
    setPairSession(null);
    setPairBusy(null);
  };

  const submitPairCode = async () => {
    if (pairBusy) return;
    setPairBusy("join");
    setPairError(null);
    setPairNotice(null);
    try {
      await joinPairing(pairCodeInput);
      setPairCodeInput("");
      setPairEntryOpen(false);
    } catch (cause) {
      setPairError(errorText(cause));
    } finally {
      setPairBusy(null);
    }
  };

  const syncPairingNow = async () => {
    setPairError(null);
    setPairNotice(t("Announcing this device's newest configuration…"));
    try {
      await nudgeSync();
      const status = await pairStatus();
      setPairedDevices(status.pairs);
    } catch (cause) {
      setPairError(errorText(cause));
    }
  };

  // The newest login is merged on the backend, so pressing this on either
  // device swaps both account lists and keeps the newer account details.
  const syncAccounts = async () => {
    if (accountsSyncing) return;
    setAccountsSyncing(true);
    setPairError(null);
    setPairNotice(t("Checking paired devices for accounts…"));
    try {
      const report = await requestAccountsSync();
      if (report.reached === 0) {
        setPairNotice(
          t("No paired device answered yet. Keep both apps open; accounts follow when it answers."),
        );
      } else {
        const parts: string[] = [];
        if (report.added > 0) {
          parts.push(t("{count} new", { count: report.added }));
        }
        if (report.updated > 0) {
          parts.push(t("{count} updated", { count: report.updated }));
        }
        setPairNotice(
          parts.length > 0
            ? t("Accounts synced: {parts}.", { parts: parts.join(", ") })
            : t("Account list is up to date. The other device gets any missing accounts in a moment."),
        );
      }
      const status = await pairStatus();
      setPairedDevices(status.pairs);
    } catch (cause) {
      setPairNotice(null);
      setPairError(errorText(cause));
    } finally {
      setAccountsSyncing(false);
    }
  };

  const unlinkDevice = (device: PairedDevice) => {
    setPairError(null);
    setPairNotice(null);
    void forgetPair(device.id)
      .then((status) => setPairedDevices(status.pairs))
      .catch((cause) => setPairError(errorText(cause)));
  };

  const applyIncoming = () => {
    if (!incoming) return;
    onLocalProfileChange(incoming.profile);
    // Muted classes and tasks marked not overdue live with the overdue rules,
    // so they are applied alongside the profile rather than left behind.
    if (incoming.settings) onOverdueSettingsChange(incoming.settings);
    // A shared configuration carries Canvas's own appearance too, when it has
    // one, so both portals move together on a paired device.
    if (incoming.canvas) {
      saveCanvasConfig(incoming.canvas);
      onSharedConfigApplied?.();
    }
    setIncoming(null);
    setShareStatus(
      t("Applied the configuration from {from}{summary}.", {
        from: incoming.from,
        summary: configSummary(incoming),
      }),
    );
  };

  const exportConfiguration = async () => {
    setShareError(null);
    try {
      const path = await exportConfig(localProfile, overdueSettings);
      setShareStatus(t("Saved to {path}", { path }));
    } catch (cause) {
      setShareError(errorText(cause));
    }
  };

  const importConfiguration = async (file?: File) => {
    if (!file) return;
    setShareError(null);
    try {
      const contents = parseConfig(await file.text());
      onLocalProfileChange(contents.profile);
      if (contents.settings) onOverdueSettingsChange(contents.settings);
      if (contents.canvas) {
        saveCanvasConfig(contents.canvas);
        onSharedConfigApplied?.();
      }
      setShareStatus(
        t("Configuration imported from the file{summary}.", {
          summary: configSummary(contents),
        }),
      );
    } catch (cause) {
      setShareError(errorText(cause));
    }
  };

  const chooseBackground = async (file?: File) => {
    if (!file) return;
    setBackgroundError(null);
    try {
      const picture = await readBackgroundImage(file);
      applyBackground(localProfile.background, picture);
    } catch (cause) {
      setBackgroundError(
        cause instanceof Error ? cause.message : t("That picture couldn't be read."),
      );
    }
  };

  const choosePhoto = async (file?: File) => {
    if (!file) return;
    setPhotoError(null);
    try {
      const picture = await readProfilePhoto(file);
      onLocalProfileChange({ ...localProfile, avatarImage: picture });
    } catch (cause) {
      setPhotoError(
        cause instanceof Error ? cause.message : t("That picture couldn't be read."),
      );
    }
  };

  const clearCache = async () => {
    setClearingCache(true);
    setCacheError(null);
    setCacheNotice(null);
    try {
      await invoke("reset_cache");
      setCacheNotice(t("Offline data cleared."));
      refreshCacheUsage();
    } catch (cause) {
      setCacheError(errorText(cause));
    } finally {
      setClearingCache(false);
      setConfirmClearCache(false);
    }
  };

  const clearEverything = async () => {
    if (clearingAll || demo) return;
    setClearingAll(true);
    setClearAllError(null);
    try {
      await invoke("reset_cache");
      await invoke("sign_out");
      setConfirmClearAll(false);
      onSignOut();
    } catch (cause) {
      setClearAllError(errorText(cause));
    } finally {
      setClearingAll(false);
    }
  };

  return (
    <div
      className={`settings-page ${appearance ? "appearance-mode" : "settings-mode"}`}
    >
      {narrow && onMode && (
        <div
          className="segmented settings-mode-switch"
          role="tablist"
          aria-label={t("Settings sections")}
        >
          <span
            className="segment-thumb"
            aria-hidden="true"
            style={{ "--segments": 2, "--segment-index": appearance ? 1 : 0 } as CSSProperties}
          />
          <button
            type="button"
            role="tab"
            aria-selected={!appearance}
            className={`segment ${appearance ? "" : "active"}`}
            onClick={() => onMode("settings")}
          >
            {t("Settings")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={appearance}
            className={`segment ${appearance ? "active" : ""}`}
            onClick={() => onMode("appearance")}
          >
            {t("Appearance")}
          </button>
        </div>
      )}

      <LanguagePicker />

      {appearanceSharing && (
        <section className="settings-card appearance-only">
          <div className="settings-card-title">
            <span>{t("Canvas appearance")}</span>
            <span>
              {!appearanceSharing.canShare
                ? t("NOT SHARED")
                : appearanceSharing.separate
                  ? t("SEPARATE")
                  : t("SHARED")}
            </span>
          </div>
          <p className="settings-copy">
            {!appearanceSharing.canShare
              ? appearanceSharing.preview
                ? t("Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.")
                : t("Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.")
              : appearanceSharing.separate
                ? t("Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.")
                : t("Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.")}
          </p>
          <div className="settings-row">
            <div>
              <strong>{t("Separate Canvas appearance")}</strong>
              <span>
                {t("Give Canvas its own theme and colours instead of sharing them with Daymap.")}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={appearanceSharing.separate}
              aria-label={t("Separate Canvas appearance")}
              className={`settings-switch ${appearanceSharing.separate ? "on" : ""}`}
              disabled={!appearanceSharing.canShare}
              onClick={() => appearanceSharing.onChange(!appearanceSharing.separate)}
            >
              <span />
            </button>
          </div>
          <div className="settings-note">
            <Icon name="info" size={13} />
            <span>
              {appearanceSharing.canShare
                ? t("Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.")
                : t("Appearance stays on this computer and is never sent to Canvas or Daymap.")}
            </span>
          </div>
        </section>
      )}

      <section className="settings-card profile-card">
        <div className="settings-profile-row">
          <div
            className="avatar settings-avatar"
            style={
              localProfile.avatarColour
                ? { background: localProfile.avatarColour }
                : undefined
            }
          >
            {accountPhoto ? (
              <img className="avatar-photo" src={accountPhoto} alt="" />
            ) : (
              localInitials(user, localProfile)
            )}
          </div>
          <div className="settings-profile-copy">
            <h2>{accountName}</h2>
            <span>
              {demo
                ? t("Sample data")
                : guest
                  ? t("Guest session · nothing is saved")
                  : canvasPortal
                    ? t("Canvas · {instance}", {
                        instance: canvasAccount?.instance ?? user.username ?? "",
                      })
                    : user.username || t("Signed in with Daymap")}
            </span>
          </div>
          {demo ? (
            <span className="pill sample">{t("SAMPLE DATA")}</span>
          ) : guest ? (
            <span className="pill guest">{t("GUEST")}</span>
          ) : (
            <span className="pill signed-in">{t("SIGNED IN")}</span>
          )}
        </div>

        <div className="settings-divider" />

        {canvasPortal ? (
          <div className="profile-grid">
            <div>
              <span>{t("Portal")}</span>
              <strong>Canvas</strong>
            </div>
            <div>
              <span>{t("Address")}</span>
              <strong>{canvasAccount?.instance ?? "—"}</strong>
            </div>
            <div>
              <span>{t("User ID")}</span>
              <strong>{canvasAccount?.userId ?? "—"}</strong>
            </div>
            <div>
              <span>{t("Session")}</span>
              <strong>{demo ? t("Sample") : guest ? t("Guest") : t("Saved")}</strong>
            </div>
          </div>
        ) : (
          <div className="profile-grid">
            <div>
              <span>{t("School")}</span>
              <strong>{demo ? t("Sample School") : schoolLabel(user)}</strong>
            </div>
            <div>
              <span>{t("School code")}</span>
              <strong>{(user.schoolCode || "—").toUpperCase()}</strong>
            </div>
            <div>
              <span>{t("Student ID")}</span>
              <strong>{user.daymapID ?? "—"}</strong>
            </div>
            <div>
              <span>{t("Role")}</span>
              <strong>{guest ? t("Guest") : t("Student")}</strong>
            </div>
          </div>
        )}
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Theme")}</span>
          <span>
            {(localProfile.gradientPresets.find(
              (preset) => gradientThemeId(preset.id) === localProfile.theme,
            )?.name ?? t(themeName(localProfile.theme))).toUpperCase()}
          </span>
        </div>
        <p className="settings-copy">
          {t("A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.")}
        </p>
        <div className="theme-grid" role="group" aria-label={t("Theme")}>
          {basicThemes.map((option) => (
            <button
              key={option.id || "system"}
              type="button"
              className={`theme-tile ${localProfile.theme === option.id ? "active" : ""}`}
              onClick={() =>
                onLocalProfileChange({ ...localProfile, theme: option.id })
              }
              aria-pressed={localProfile.theme === option.id}
            >
              <span
                className="theme-preview"
                style={{ background: BASIC_THEME_PREVIEWS[option.id] }}
                aria-hidden="true"
              />
              <span className="theme-tile-name">{t(option.name)}</span>
              <span className="theme-swatches" aria-hidden="true">
                {option.swatches.map((colour) => (
                  <i key={colour} style={{ background: colour }} />
                ))}
              </span>
            </button>
          ))}
        </div>

        <div className="theme-group-label">
          <span>{t("Colour themes")}</span>
          {backgroundActive && <span>{t("NOT AVAILABLE WITH A BACKGROUND")}</span>}
        </div>
        {backgroundActive ? (
          <p className="settings-copy theme-locked-copy">
            {t("A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.")}
          </p>
        ) : (
          <div className="theme-grid" role="group" aria-label={t("Colour themes")}>
            {colourThemes.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`theme-tile ${localProfile.theme === option.id ? "active" : ""}`}
                onClick={() =>
                  onLocalProfileChange({ ...localProfile, theme: option.id })
                }
                aria-pressed={localProfile.theme === option.id}
              >
                <span
                  className="theme-preview"
                  style={{
                    backgroundImage: option.gradient,
                    backgroundColor: option.base,
                  }}
                  aria-hidden="true"
                />
                <span className="theme-tile-name">{t(option.name)}</span>
                <span className="theme-swatches" aria-hidden="true">
                  {option.swatches.map((colour) => (
                    <i key={colour} style={{ background: colour }} />
                  ))}
                </span>
              </button>
            ))}
            <button
              type="button"
              className={`theme-tile ${gradientTheme ? "active" : ""}`}
              onClick={() =>
                onLocalProfileChange({
                  ...localProfile,
                  theme: CUSTOM_THEME_ID,
                  customTheme,
                })
              }
              aria-pressed={gradientTheme}
            >
              <span
                className="theme-preview blurred"
                style={{
                  backgroundImage: customThemeGradient(customTheme),
                  backgroundColor: customThemeBase(customTheme),
                }}
                aria-hidden="true"
              />
              <span className="theme-tile-name">{t("Advanced")}</span>
              <span className="theme-swatches" aria-hidden="true">
                {customTheme.colours.slice(0, 3).map((stop, index) => (
                  <i key={index} style={{ background: stop.colour }} />
                ))}
              </span>
            </button>
            {localProfile.gradientPresets.map((preset) => {
              const id = gradientThemeId(preset.id);
              const active = localProfile.theme === id;
              return (
                <div
                  className={`theme-tile saved ${active ? "active" : ""}`}
                  key={preset.id}
                >
                  <button
                    type="button"
                    className="theme-tile-main"
                    onClick={() =>
                      onLocalProfileChange({ ...localProfile, theme: id })
                    }
                    aria-pressed={active}
                  >
                    <span
                      className="theme-preview"
                      style={{
                        backgroundImage: customThemeGradient(preset.theme),
                        backgroundColor: customThemeBase(preset.theme),
                      }}
                      aria-hidden="true"
                    />
                    <span className="theme-tile-name">{preset.name}</span>
                    <span className="theme-swatches" aria-hidden="true">
                      {preset.theme.colours.slice(0, 3).map((stop, index) => (
                        <i key={index} style={{ background: stop.colour }} />
                      ))}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="theme-tile-remove"
                    onClick={() => deleteGradientPreset(preset.id)}
                    aria-label={t("Delete {name}", { name: preset.name })}
                    title={t("Delete {name}", { name: preset.name })}
                  >
                    <Icon name="close" size={10} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <div className="settings-row">
          <div>
            <strong>{t("Accent colour")}</strong>
            <span>
              {t("Buttons, links and highlights. Leave it unset to use the theme's own accent.")}
            </span>
          </div>
          <ColourSwatches
            label={t("Accent colour")}
            value={localProfile.accent}
            onPick={(colour) =>
              onLocalProfileChange({ ...localProfile, accent: colour })
            }
          />
        </div>
      </section>

      {gradientTheme && !backgroundActive && (
        <section className="settings-card appearance-only">
          <div className="settings-card-title">
            <span>
              {activePresetId
                ? localProfile.gradientPresets.find(
                    (preset) => preset.id === activePresetId,
                  )?.name ?? t("Advanced gradient")
                : t("Advanced gradient")}
            </span>
            <span>
              {t("{count} COLOURS", { count: customTheme.colours.length })}
            </span>
          </div>
          <p className="settings-copy">
            {t("Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.")}
          </p>
          <div className="gradient-preview">
            <span
              aria-hidden="true"
              style={{
                backgroundImage: customThemeGradient(customTheme),
                backgroundColor: customThemeBase(customTheme),
                filter: customTheme.blur
                  ? `blur(${customTheme.blur}px)`
                  : undefined,
              }}
            />
          </div>

          <div className="gradient-stops">
            {customTheme.colours.map((stop, index) => (
              <div className="gradient-stop" key={index}>
                <input
                  type="color"
                  className="gradient-colour"
                  value={stop.colour}
                  aria-label={t("Gradient colour {number}", { number: index + 1 })}
                  onChange={(event) =>
                    setCustomStop(index, { colour: event.target.value })
                  }
                />
                <input
                  type="range"
                  className="gradient-range"
                  min={0}
                  max={100}
                  step={1}
                  value={stop.position}
                  aria-label={t("Colour {number} position", { number: index + 1 })}
                  onChange={(event) =>
                    setCustomStop(index, { position: Number(event.target.value) })
                  }
                />
                <span className="gradient-value">{formatNumber(stop.position)}%</span>
                <button
                  type="button"
                  className="gradient-remove"
                  aria-label={t("Remove colour {number}", { number: index + 1 })}
                  disabled={customTheme.colours.length <= CUSTOM_THEME_MIN_COLOURS}
                  onClick={() =>
                    setCustomTheme({
                      colours: customTheme.colours.filter(
                        (_, position) => position !== index,
                      ),
                    })
                  }
                >
                  <Icon name="close" size={11} />
                </button>
              </div>
            ))}
          </div>
          <div className="preset-save-row">
            <input
              className="local-name-input preset-name-input"
              value={presetName}
              maxLength={40}
              placeholder={t("Gradient {number}", {
                number: localProfile.gradientPresets.length + 1,
              })}
              aria-label={t("Saved gradient name")}
              onChange={(event) => setPresetName(event.target.value)}
            />
            <button
              type="button"
              className="secondary-button"
              onClick={saveGradientPreset}
            >
              {t("Save as tile")}
            </button>
            {activePresetId && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => deleteGradientPreset(activePresetId)}
              >
                {t("Delete tile")}
              </button>
            )}
          </div>
          <div className="gradient-add-row">
            <button
              type="button"
              className="secondary-button"
              disabled={customTheme.colours.length >= CUSTOM_THEME_MAX_COLOURS}
              onClick={() =>
                setCustomTheme({
                  colours: [
                    ...customTheme.colours,
                    {
                      colour:
                        customTheme.colours[customTheme.colours.length - 1]
                          ?.colour ?? "#8b7cf6",
                      position: 100,
                    },
                  ],
                })
              }
            >
              {t("Add colour")}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setCustomTheme(CUSTOM_THEME_DEFAULTS)}
            >
              {t("Reset gradient")}
            </button>
          </div>

          <div className="settings-row gradient-control">
            <div>
              <strong>{t("Rotation")}</strong>
              <span>{t("The direction the colours are laid out along.")}</span>
            </div>
            <div className="gradient-slider">
              <input
                type="range"
                className="gradient-range"
                min={0}
                max={360}
                step={5}
                value={customTheme.angle}
                aria-label={t("Gradient rotation")}
                onChange={(event) =>
                  setCustomTheme({ angle: Number(event.target.value) })
                }
              />
              <span className="gradient-value">{formatNumber(customTheme.angle)}°</span>
            </div>
          </div>
          <div className="settings-row gradient-control">
            <div>
              <strong>{t("Blur")}</strong>
              <span>{t("Softens the colours so they blend into each other.")}</span>
            </div>
            <div className="gradient-slider">
              <input
                type="range"
                className="gradient-range"
                min={0}
                max={50}
                step={1}
                value={customTheme.blur}
                aria-label={t("Gradient blur")}
                onChange={(event) =>
                  setCustomTheme({ blur: Number(event.target.value) })
                }
              />
              <span className="gradient-value">{formatNumber(customTheme.blur)}px</span>
            </div>
          </div>
          <div className="settings-note">
            <Icon name="info" size={13} />
            <span>
              {t("Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.")}
            </span>
          </div>
        </section>
      )}

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Background")}</span>
          {(localProfile.background || localProfile.backgroundImage) && (
            <span>{t("CUSTOM")}</span>
          )}
        </div>
        <p className="settings-copy">
          {t("A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.")}
        </p>
        <div className="background-grid" role="group" aria-label={t("Background")}>
          <button
            type="button"
            className={`background-tile ${!localProfile.background && !localProfile.backgroundImage ? "active" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                background: "",
                backgroundImage: "",
                backgroundFull: false,
              })
            }
            aria-pressed={!localProfile.background && !localProfile.backgroundImage}
          >
            <span className="background-preview none" aria-hidden="true" />
            <span>{t("None")}</span>
          </button>
          {BACKGROUND_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`background-tile ${localProfile.background === option.id && !localProfile.backgroundImage ? "active" : ""}`}
              onClick={() => applyBackground(option.id)}
              aria-pressed={
                localProfile.background === option.id && !localProfile.backgroundImage
              }
            >
              <span
                className="background-preview"
                style={{ background: option.preview }}
                aria-hidden="true"
              />
              <span>{t(option.name)}</span>
            </button>
          ))}
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Your own picture")}</strong>
            <span>
              {t("A wallpaper from this device. It is resized, kept on this computer and never uploaded.")}
            </span>
          </div>
          <div className="profile-photo-controls">
            <input
              ref={backgroundInput}
              type="file"
              accept="image/*"
              className="profile-photo-input"
              onChange={(event) => {
                void chooseBackground(event.target.files?.[0]);
                event.target.value = "";
              }}
              aria-label={t("Choose background picture")}
            />
            <button
              type="button"
              className="secondary-button"
              onClick={() => backgroundInput.current?.click()}
            >
              {localProfile.backgroundImage ? t("Change picture") : t("Choose picture")}
            </button>
            {localProfile.backgroundImage && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setBackgroundError(null);
                  onLocalProfileChange({ ...localProfile, backgroundImage: "" });
                }}
              >
                {t("Remove")}
              </button>
            )}
          </div>
        </div>
        {localProfile.backgroundImage && (
          <div
            className="background-current"
            style={{ backgroundImage: `url("${localProfile.backgroundImage}")` }}
            role="img"
            aria-label={t("Current background picture")}
          />
        )}
        {localProfile.backgroundImage && (
          <>
            <div className="settings-row gradient-control">
              <div>
                <strong>{t("Dim")}</strong>
                <span>{t("How much the theme's surface colour veils the picture.")}</span>
              </div>
              <div className="gradient-slider">
                <input
                  type="range"
                  className="gradient-range"
                  min={0}
                  max={90}
                  step={5}
                  value={localProfile.backgroundDim}
                  aria-label={t("Background dim")}
                  onChange={(event) =>
                    onLocalProfileChange({
                      ...localProfile,
                      backgroundDim: Number(event.target.value),
                    })
                  }
                />
                <span className="gradient-value">
                  {formatNumber(localProfile.backgroundDim)}%
                </span>
              </div>
            </div>
            <div className="settings-row gradient-control">
              <div>
                <strong>{t("Blur")}</strong>
                <span>{t("Softens the picture so panels and text stay readable.")}</span>
              </div>
              <div className="gradient-slider">
                <input
                  type="range"
                  className="gradient-range"
                  min={0}
                  max={40}
                  step={1}
                  value={localProfile.backgroundBlur}
                  aria-label={t("Background blur")}
                  onChange={(event) =>
                    onLocalProfileChange({
                      ...localProfile,
                      backgroundBlur: Number(event.target.value),
                    })
                  }
                />
                <span className="gradient-value">
                  {formatNumber(localProfile.backgroundBlur)}px
                </span>
              </div>
            </div>
            <div className="settings-row">
              <div>
                <strong>{t("Fit")}</strong>
                <span>{t("Fill the window, or show the whole picture with edges.")}</span>
              </div>
              <select
                className="settings-select"
                value={localProfile.backgroundFit}
                aria-label={t("Background fit")}
                onChange={(event) =>
                  onLocalProfileChange({
                    ...localProfile,
                    backgroundFit: event.target.value as LocalProfile["backgroundFit"],
                  })
                }
              >
                <option value="cover">{t("Fill the window")}</option>
                <option value="contain">{t("Show the whole picture")}</option>
              </select>
            </div>
          </>
        )}
        {backgroundError && (
          <p className="settings-update-error" role="alert">
            {backgroundError}
          </p>
        )}
        {(localProfile.background || localProfile.backgroundImage) && (
          <div className="settings-row">
            <div>
              <strong>{t("Full-window background")}</strong>
              <span>
                {t("On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.")}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={localProfile.backgroundFull}
              aria-label={t("Full-window background")}
              className={`settings-switch ${localProfile.backgroundFull ? "on" : ""}`}
              onClick={() =>
                onLocalProfileChange({
                  ...localProfile,
                  backgroundFull: !localProfile.backgroundFull,
                })
              }
            >
              <span />
            </button>
          </div>
        )}
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("File types")}</span>
          {customFileColours > 0 && (
            <span>{t("{count} CUSTOM", { count: customFileColours })}</span>
          )}
        </div>
        <p className="settings-copy">
          {t("Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.")}
        </p>
        <div className="file-preview" aria-label={t("File badge preview")}>
          <span className="file-preview-label">{t("PREVIEW")}</span>
          {FILE_TYPE_PREVIEW_NAMES.map((name) => (
            <div className="file-preview-row" key={name}>
              <FileTypePill type={fileTypeFor(localProfile, name)} />
              <span className="file-preview-name">{name}</span>
              <span className="file-preview-action">{t("Download")}</span>
            </div>
          ))}
        </div>
        <div className="file-colour-list">
          {FILE_TYPE_GROUPS.map((group) => {
            const type = fileTypeFor(localProfile, `file.${group.extensions[0]}`);
            return (
              <label className="file-colour-row" key={group.id}>
                <FileTypePill type={type} />
                <span className="file-colour-copy">
                  <strong>{t(group.label)}</strong>
                  <span>
                    {group.extensions
                      .slice(0, 6)
                      .map((extension) => extension.toUpperCase())
                      .join(" · ")}
                    {group.extensions.length > 6
                      ? ` +${formatNumber(group.extensions.length - 6)}`
                      : ""}
                  </span>
                </span>
                <input
                  type="color"
                  className="file-colour-input"
                  value={type.colour}
                  aria-label={t("{group} colour", { group: t(group.label) })}
                  onChange={(event) =>
                    onLocalProfileChange(
                      withFileTypeColour(localProfile, group.id, event.target.value),
                    )
                  }
                />
              </label>
            );
          })}
        </div>
        {customExtensions.length > 0 && (
          <>
            <div className="theme-group-label">
              <span>{t("Your own extensions")}</span>
              <span>{t("{count} SET", { count: customExtensions.length })}</span>
            </div>
            <div className="file-colour-list">
              {customExtensions.map((extension) => {
                const type = fileTypeFor(localProfile, `file.${extension}`);
                return (
                  <div className="file-colour-row" key={extension}>
                    <FileTypePill type={type} />
                    <span className="file-colour-copy">
                      <strong>{extension.toUpperCase()}</strong>
                      <span>{t("Coloured on its own")}</span>
                    </span>
                    <input
                      type="color"
                      className="file-colour-input"
                      value={type.colour}
                      aria-label={t("{extension} colour", {
                        extension: extension.toUpperCase(),
                      })}
                      onChange={(event) =>
                        onLocalProfileChange(
                          withFileTypeColour(localProfile, extension, event.target.value),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="file-colour-remove"
                      aria-label={t("Remove {extension}", {
                        extension: extension.toUpperCase(),
                      })}
                      title={t("Remove {extension}", {
                        extension: extension.toUpperCase(),
                      })}
                      onClick={() =>
                        onLocalProfileChange(withFileTypeColour(localProfile, extension, ""))
                      }
                    >
                      <Icon name="close" size={10} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
        <div className="file-add-row">
          <input
            className="local-name-input"
            value={fileExtensionDraft}
            maxLength={12}
            placeholder="psd"
            aria-label={t("Extension to colour")}
            onChange={(event) => setFileExtensionDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addFileExtension();
            }}
          />
          <button
            type="button"
            className="secondary-button"
            disabled={!normalizeExtension(fileExtensionDraft)}
            onClick={addFileExtension}
          >
            {t("Add extension")}
          </button>
          {customFileColours > 0 && (
            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                onLocalProfileChange({ ...localProfile, fileTypeColours: {} })
              }
            >
              {t("Reset colours")}
            </button>
          )}
        </div>
        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {t("Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.")}
          </span>
        </div>
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Interface")}</span>
        </div>
        <p className="settings-copy">
          {t("Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.")}
        </p>
        <div className="settings-row">
          <div>
            <strong>{t("Density")}</strong>
            <span>{t("Compact fits more rows on screen.")}</span>
          </div>
          <select
            className="settings-select"
            value={localProfile.density}
            aria-label={t("Interface density")}
            onChange={(event) =>
              onLocalProfileChange({
                ...localProfile,
                density: event.target.value as LocalProfile["density"],
              })
            }
          >
            <option value="comfortable">{t("Comfortable")}</option>
            <option value="compact">{t("Compact")}</option>
          </select>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Text size")}</strong>
            <span>{t("Scales the interface without moving anything out of place.")}</span>
          </div>
          <select
            className="settings-select"
            value={localProfile.textSize}
            aria-label={t("Text size")}
            onChange={(event) =>
              onLocalProfileChange({
                ...localProfile,
                textSize: event.target.value as LocalProfile["textSize"],
              })
            }
          >
            <option value="small">{t("Small")}</option>
            <option value="medium">{t("Medium")}</option>
            <option value="large">{t("Large")}</option>
            <option value="xlarge">{t("Extra large")}</option>
          </select>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Font")}</strong>
            <span>
              {t("Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.")}
            </span>
          </div>
          <select
            className="settings-select"
            value={localProfile.font}
            aria-label={t("Font")}
            onChange={(event) =>
              onLocalProfileChange({
                ...localProfile,
                font: event.target.value as LocalProfile["font"],
              })
            }
          >
            <option value="system">{t("System")}</option>
            <option value="rounded">{t("Rounded")}</option>
            <option value="serif">{t("Serif")}</option>
            <option value="mono">{t("Monospace")}</option>
            <option value="dyslexia">{t("Dyslexia-friendly")}</option>
          </select>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Reduce motion")}</strong>
            <span>{t("Removes transitions and animated spinners where possible.")}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.reduceMotion}
            aria-label={t("Reduce motion")}
            className={`settings-switch ${localProfile.reduceMotion ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                reduceMotion: !localProfile.reduceMotion,
              })
            }
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Reduce transparency")}</strong>
            <span>{t("Makes the frosted theme panels opaque for easier reading.")}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.reduceTransparency}
            aria-label={t("Reduce transparency")}
            className={`settings-switch ${localProfile.reduceTransparency ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                reduceTransparency: !localProfile.reduceTransparency,
              })
            }
          >
            <span />
          </button>
        </div>
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Overview cards")}</span>
          {localProfile.overviewStats.length < OVERVIEW_STAT_OPTIONS.length && (
            <span>
              {t("{shown} of {total}", {
                shown: formatNumber(localProfile.overviewStats.length),
                total: formatNumber(OVERVIEW_STAT_OPTIONS.length),
              })}
            </span>
          )}
        </div>
        <p className="settings-copy">
          {t("Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.")}
        </p>
        {OVERVIEW_STAT_OPTIONS.map((stat) => {
          const shown = localProfile.overviewStats.includes(stat);
          return (
            <div className="settings-row" key={stat}>
              <div>
                <strong>{t(OVERVIEW_STAT_LABELS[stat])}</strong>
                <span>{t(OVERVIEW_STAT_COPY[stat])}</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={shown}
                aria-label={t("Show {name} card", {
                  name: t(OVERVIEW_STAT_LABELS[stat]),
                })}
                className={`settings-switch ${shown ? "on" : ""}`}
                onClick={() =>
                  onLocalProfileChange({
                    ...localProfile,
                    // Rebuilt in the fixed card order, so turning one back on
                    // puts it where it belongs instead of at the end.
                    overviewStats: shown
                      ? localProfile.overviewStats.filter((entry) => entry !== stat)
                      : OVERVIEW_STAT_OPTIONS.filter(
                          (entry) =>
                            entry === stat || localProfile.overviewStats.includes(entry),
                        ),
                  })
                }
              >
                <span />
              </button>
            </div>
          );
        })}
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Sidebar")}</span>
          {localProfile.hiddenSections.length > 0 && (
            <span>
              {t("{count} HIDDEN", { count: localProfile.hiddenSections.length })}
            </span>
          )}
        </div>
        <p className="settings-copy">
          {canvasPortal
            ? t("Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.")
            : t("Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.")}
        </p>
        <div className="settings-row">
          <div>
            <strong>{t("Collapsed sidebar")}</strong>
            <span>{t("Show icons only until you expand it again.")}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.sidebarCollapsed}
            aria-label={t("Collapsed sidebar")}
            className={`settings-switch ${localProfile.sidebarCollapsed ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                sidebarCollapsed: !localProfile.sidebarCollapsed,
              })
            }
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Sidebar badges")}</strong>
            <span>{t("Show overdue and unread counts beside the pages.")}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.showBadges}
            aria-label={t("Sidebar badges")}
            className={`settings-switch ${localProfile.showBadges ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                showBadges: !localProfile.showBadges,
              })
            }
          >
            <span />
          </button>
        </div>
        {!canvasPortal && (
          <>
            <div className="settings-row">
              <div>
                <strong>{t("Open on")}</strong>
                <span>{t("The page Daymap shows when it starts.")}</span>
              </div>
              <select
                className="settings-select"
                value={localProfile.defaultSection}
                aria-label={t("Page to open on")}
                onChange={(event) =>
                  onLocalProfileChange({
                    ...localProfile,
                    defaultSection: event.target.value as Section,
                  })
                }
              >
                {START_PAGES.map((page) => (
                  <option key={page.id} value={page.id}>
                    {t(page.label)}
                  </option>
                ))}
              </select>
            </div>
            <div className="theme-group-label">
              <span>{t("Pages")}</span>
              <span>{t("REORDER OR HIDE")}</span>
            </div>
            <div className="sidebar-order-list">
              {localProfile.sectionOrder.map((id, index) => {
                const meta = SECTION_META[id];
                const hidden = localProfile.hiddenSections.includes(id);
                return (
                  <div className="sidebar-order-row" key={id}>
                    <span className="sidebar-order-name">
                      <Icon name={meta.icon} size={15} />
                      <span>{t(meta.label)}</span>
                    </span>
                    <div className="sidebar-order-actions">
                      <button
                        type="button"
                        className="order-button"
                        disabled={index === 0}
                        aria-label={t("Move {name} up", { name: t(meta.label) })}
                        onClick={() => moveSection(id, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="order-button"
                        disabled={index === localProfile.sectionOrder.length - 1}
                        aria-label={t("Move {name} down", { name: t(meta.label) })}
                        onClick={() => moveSection(id, 1)}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={!hidden}
                        aria-label={t("Show {name}", { name: t(meta.label) })}
                        title={
                          hidden
                            ? t("Show {name}", { name: t(meta.label) })
                            : t("Hide {name}", { name: t(meta.label) })
                        }
                        className={`settings-switch ${hidden ? "" : "on"}`}
                        onClick={() => toggleSection(id)}
                      >
                        <span />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("View defaults")}</span>
        </div>
        <p className="settings-copy">
          {t("The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.")}
        </p>
        <div className="settings-row">
          <div>
            <strong>{t("Remember timetable view")}</strong>
            <span>
              {localProfile.timetableSaveView
                ? t("Opens in {view} view, the last one you used.", {
                    view:
                      localProfile.timetableView === "week" ? t("Week") : t("Day"),
                  })
                : t("Off, so the timetable always opens in Day view.")}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.timetableSaveView}
            aria-label={t("Remember timetable view")}
            className={`settings-switch ${localProfile.timetableSaveView ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                timetableSaveView: !localProfile.timetableSaveView,
              })
            }
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Remember task view")}</strong>
            <span>{t("Reopen Tasks with the filter, sort and grouping you last used.")}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.taskSaveView}
            aria-label={t("Remember task view")}
            className={`settings-switch ${localProfile.taskSaveView ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                taskSaveView: !localProfile.taskSaveView,
              })
            }
          >
            <span />
          </button>
        </div>
        {localProfile.taskSaveView && (
          <>
            <div className="settings-row">
              <div>
                <strong>{t("Task filter")}</strong>
                <span>{t("Which tasks Tasks opens on.")}</span>
              </div>
              <select
                className="settings-select"
                value={localProfile.taskFilter}
                aria-label={t("Default task filter")}
                onChange={(event) =>
                  onLocalProfileChange({
                    ...localProfile,
                    taskFilter: event.target.value as LocalProfile["taskFilter"],
                  })
                }
              >
                <option value="upcoming">{t("Upcoming")}</option>
                <option value="overdue">{t("Overdue")}</option>
                <option value="completed">{t("Completed")}</option>
                <option value="all">{t("All")}</option>
              </select>
            </div>
            <div className="settings-row">
              <div>
                <strong>{t("Task sorting")}</strong>
                <span>{t("The order inside each group.")}</span>
              </div>
              <select
                className="settings-select"
                value={localProfile.taskSort}
                aria-label={t("Default task sorting")}
                onChange={(event) =>
                  onLocalProfileChange({
                    ...localProfile,
                    taskSort: event.target.value as LocalProfile["taskSort"],
                  })
                }
              >
                <option value="due">{t("Due date")}</option>
                <option value="class">{t("Class")}</option>
                <option value="name">{t("Name")}</option>
              </select>
            </div>
            <div className="settings-row">
              <div>
                <strong>{t("Task grouping")}</strong>
                <span>{t("Group tasks by date or by class.")}</span>
              </div>
              <select
                className="settings-select"
                value={localProfile.taskGrouping}
                aria-label={t("Default task grouping")}
                onChange={(event) =>
                  onLocalProfileChange({
                    ...localProfile,
                    taskGrouping: event.target.value as LocalProfile["taskGrouping"],
                  })
                }
              >
                <option value="date">{t("Date")}</option>
                <option value="class">{t("Class")}</option>
              </select>
            </div>
          </>
        )}
        <div className="settings-row">
          <div>
            <strong>{t("Message previews")}</strong>
            <span>{t("How much of each message appears in the list.")}</span>
          </div>
          <select
            className="settings-select"
            value={localProfile.messagePreview}
            aria-label={t("Message previews")}
            onChange={(event) =>
              onLocalProfileChange({
                ...localProfile,
                messagePreview: event.target.value as LocalProfile["messagePreview"],
              })
            }
          >
            <option value="full">{t("Preview text")}</option>
            <option value="subject">{t("Subject only")}</option>
            <option value="compact">{t("Compact rows")}</option>
          </select>
        </div>
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Local profile")}</span>
        </div>
        <p className="settings-copy">
          {canvasPortal
            ? t("Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.")
            : t("Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.")}
        </p>
        <form
          className="local-profile-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveDisplayName();
          }}
        >
          <label htmlFor="local-display-name">{t("Display name")}</label>
          <div className="local-name-controls">
            <input
              id="local-display-name"
              className="local-name-input"
              value={nameDraft}
              maxLength={60}
              placeholder={displayName(user)}
              onChange={(event) => setNameDraft(event.target.value)}
              aria-label={t("Local display name")}
            />
            <button
              type="submit"
              className="secondary-button"
              disabled={!nameDirty}
            >
              {t("Save")}
            </button>
          </div>
          <small>
            {localProfile.displayName
              ? t("Showing “{name}” instead of “{original}”.", {
                  name: accountName,
                  original: displayName(user),
                })
              : t("Currently showing the name {portal} returns: “{name}”.", {
                  portal: canvasPortal ? "Canvas" : "Daymap",
                  name: displayName(user),
                })}
          </small>
        </form>
        {!canvasPortal && (
          <div className="settings-row">
            <div>
              <strong>{t("Daymap profile picture")}</strong>
              <span>
                {!localProfile.useDaymapPhoto
                  ? t("Off, so the initials are used and Daymap is never asked for a picture.")
                  : photoStatus === "loading"
                    ? t("Loading your picture from Daymap…")
                    : photoStatus === "missing"
                      ? t("Daymap didn't return a picture for this account, so the initials are used.")
                      : t("Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.")}
              </span>
            </div>
            <div className="profile-photo-controls">
              {localProfile.useDaymapPhoto && onRefreshPhoto && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={onRefreshPhoto}
                  disabled={photoStatus === "loading"}
                >
                  {photoStatus === "loading"
                    ? daymapPhoto
                      ? t("Refreshing…")
                      : t("Loading…")
                    : daymapPhoto
                      ? t("Refresh")
                      : t("Load picture")}
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={localProfile.useDaymapPhoto}
                aria-label={t("Load my Daymap profile picture")}
                className={`settings-switch ${localProfile.useDaymapPhoto ? "on" : ""}`}
                onClick={() =>
                  onLocalProfileChange({
                    ...localProfile,
                    useDaymapPhoto: !localProfile.useDaymapPhoto,
                  })
                }
              >
                <span />
              </button>
            </div>
          </div>
        )}
        <div className="settings-row">
          <div>
            <strong>{t("Avatar colour")}</strong>
            <span>{t("Used behind your initials instead of the default gradient.")}</span>
          </div>
          <ColourSwatches
            label={t("Avatar colour")}
            value={localProfile.avatarColour}
            onPick={(colour) =>
              onLocalProfileChange({ ...localProfile, avatarColour: colour })
            }
          />
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Profile picture")}</strong>
            <span>
              {t("Use a picture from this device. It is cropped to a circle and stays on this computer.")}
            </span>
          </div>
          <div className="profile-photo-controls">
            <input
              ref={photoInput}
              type="file"
              accept="image/*"
              className="profile-photo-input"
              onChange={(event) => {
                void choosePhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
              aria-label={t("Choose profile picture")}
            />
            <button
              type="button"
              className="secondary-button"
              onClick={() => photoInput.current?.click()}
            >
              {localProfile.avatarImage ? t("Change picture") : t("Choose picture")}
            </button>
            {localProfile.avatarImage && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setPhotoError(null);
                  onLocalProfileChange({ ...localProfile, avatarImage: "" });
                }}
              >
                {t("Remove")}
              </button>
            )}
          </div>
        </div>
        {photoError && (
          <p className="settings-update-error" role="alert">
            {photoError}
          </p>
        )}
        {hasLocalProfile && (
          <div className="settings-row">
            <div>
              <strong>{t("Reset local profile")}</strong>
              <span>
                {canvasPortal
                  ? t("Restores the default name and avatar, and clears colours, course and sender names.")
                  : t("Restores the Daymap name and default avatar, and clears colours, class and teacher names.")}
              </span>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => onLocalProfileChange(emptyLocalProfile())}
            >
              {t("Reset")}
            </button>
          </div>
        )}
        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {canvasPortal
              ? t("Saved on this computer. Nothing here is sent to Canvas or Daymap.")
              : t("Saved on this computer for this Daymap account. Nothing here is sent to Daymap.")}
          </span>
        </div>
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>
            {canvasPortal
              ? t("Course names and colours")
              : t("Class names and colours")}
          </span>
          {taggedClasses > 0 && (
            <span>{t("{count} SET", { count: taggedClasses })}</span>
          )}
        </div>
        <p className="settings-copy">
          {canvasPortal
            ? t("Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.")
            : t("Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.")}
        </p>
        {classColourOptions.length === 0 ? (
          <p className="overdue-empty">
            {canvasPortal
              ? t("Courses appear here after a refresh.")
              : t("Classes appear here after a refresh.")}
          </p>
        ) : (
          <div className="class-label-list">
            {classColourOptions.map((entry) => (
              <div className="class-label-row" key={entry.key}>
                <span className="class-label-original" title={entry.name}>
                  {entry.name}
                </span>
                <input
                  className="class-icon-input"
                  value={localProfile.classIcons?.[entry.key] ?? ""}
                  maxLength={8}
                  placeholder=""
                  title={t("Optional icon")}
                  aria-label={t("Icon for {name}", { name: entry.name })}
                  onChange={(event) =>
                    onLocalProfileChange(
                      withClassIcon(localProfile, entry.labels, event.target.value),
                    )
                  }
                />
                <input
                  className="class-name-input"
                  value={localProfile.classNames?.[entry.key] ?? ""}
                  maxLength={40}
                  placeholder={entry.name}
                  aria-label={t("Display name for {name}", { name: entry.name })}
                  onChange={(event) =>
                    onLocalProfileChange(
                      withClassLabel(localProfile, entry.labels, event.target.value),
                    )
                  }
                />
                <ColourSwatches
                  label={t("Colour for {name}", { name: entry.name })}
                  value={classColourOf(entry.labels)}
                  onPick={(colour) =>
                    onLocalProfileChange(
                      withClassColour(localProfile, entry.labels, colour),
                    )
                  }
                />
              </div>
            ))}
          </div>
        )}
        {(taggedClasses > 0 || taggedAssignments > 0) && (
          <div className="settings-row">
            <div>
              <strong>{t("Saved colours")}</strong>
              <span>
                {t("{classes} and {assignments} set.", {
                  classes: t("{count} class", { count: taggedClasses }),
                  assignments: t("{count} assignment", { count: taggedAssignments }),
                })}
              </span>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                onLocalProfileChange({
                  ...localProfile,
                  classColours: {},
                  taskColours: {},
                })
              }
            >
              {t("Clear all")}
            </button>
          </div>
        )}
        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {t("The icon is optional, assignment colours are set on each task, and everything here stays on this computer.")}
          </span>
        </div>
      </section>

      <section className="settings-card appearance-only">
        <div className="settings-card-title">
          <span>{t("Message names and colours")}</span>
          {taggedSenders > 0 && (
            <span>{t("{count} TAGGED", { count: taggedSenders })}</span>
          )}
        </div>
        <p className="settings-copy">
          {canvasPortal
            ? t("Rename the people who appear in your Canvas conversations and give each one a colour.")
            : t("Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.")}
        </p>

        {!canvasPortal && (
        <div className="contact-colour-search">
          <div className="search-field">
            <Icon name="search" size={14} />
            <input
              value={contactQuery}
              onChange={(event) => setContactQuery(event.target.value)}
              placeholder={t("Search contacts by name (minimum 3 characters)")}
              aria-label={t("Search contacts for a colour")}
              disabled={!canSearchContacts}
            />
            {contactSearching && <span className="spinner" />}
            {contactQuery && !contactSearching && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setContactQuery("")}
                aria-label={t("Clear contact search")}
              >
                <Icon name="close" size={13} />
              </button>
            )}
          </div>
          {!canSearchContacts && (
            <span className="compose-hint">
              {t("Contact search is available in the desktop app.")}
            </span>
          )}
          {contactError && (
            <div className="inline-error" role="alert">
              <Icon name="warning" size={13} />
              <span>{contactError}</span>
            </div>
          )}
          {!contactSearching &&
            canSearchContacts &&
            contactQuery.trim().length >= 3 &&
            !contactError &&
            contactResults.length === 0 && (
              <span className="compose-hint">{t("No matching contacts.")}</span>
            )}
          {contactResults.length > 0 && (
            <div className="sender-colour-list contact-colour-results">
              {contactResults.map((person) => (
                <PersonColourRow
                  key={person.id}
                  name={person.title}
                  meta={person.typeLabel}
                  colour={senderColour(localProfile, person.title)}
                  onPick={(colour) => setSenderColour(person.title, colour)}
                />
              ))}
            </div>
          )}
        </div>
        )}

        {teacherOptions.length > 0 && (
          <div className="colour-group">
            <span className="colour-group-label">{t("Teachers in your subjects")}</span>
            <div className="class-label-list">
              {teacherOptions.map((teacher) => (
                <div className="class-label-row teacher-row" key={teacher.key}>
                  <span className="class-label-original" title={teacher.name}>
                    {teacher.name}
                  </span>
                  <input
                    className="class-name-input teacher-name-input"
                    value={localNameFor(localProfile, teacher.name)}
                    maxLength={40}
                    placeholder={teacher.name}
                    aria-label={t("Display name for {name}", { name: teacher.name })}
                    onChange={(event) =>
                      onLocalProfileChange(
                        withTeacherName(
                          localProfile,
                          teacher.name,
                          event.target.value,
                        ),
                      )
                    }
                  />
                  <ColourSwatches
                    label={t("Colour for {name}", { name: teacher.name })}
                    value={senderColour(localProfile, teacher.name)}
                    onPick={(colour) => setSenderColour(teacher.name, colour)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="colour-group">
          <span className="colour-group-label">{t("Message senders")}</span>
          {messageSenderOptions.length === 0 ? (
            <p className="overdue-empty">
              {canvasPortal
                ? t("No conversation senders yet. Names and colours appear here after a refresh.")
                : t("No other senders yet. Names and colours appear here after a refresh.")}
            </p>
          ) : (
            <div className="class-label-list">
              {messageSenderOptions.map((sender) => (
                <div className="class-label-row teacher-row" key={sender.key}>
                  <span className="class-label-original" title={sender.original}>
                    {sender.name}
                  </span>
                  <input
                    className="class-name-input teacher-name-input"
                    value={localNameFor(localProfile, sender.original)}
                    maxLength={40}
                    placeholder={sender.original}
                    aria-label={t("Display name for {name}", { name: sender.original })}
                    onChange={(event) =>
                      onLocalProfileChange(
                        withTeacherName(
                          localProfile,
                          sender.original,
                          event.target.value,
                        ),
                      )
                    }
                  />
                  <ColourSwatches
                    label={t("Colour for {name}", { name: sender.original })}
                    value={senderColour(localProfile, sender.original)}
                    onPick={(colour) => setSenderColour(sender.original, colour)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        {taggedSenders > 0 && (
          <div className="settings-row">
            <div>
              <strong>{t("Saved colours")}</strong>
              <span>
                {t("{count} sender tagged on this computer", {
                  count: taggedSenders,
                })}
              </span>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                onLocalProfileChange({ ...localProfile, senderColours: {} })
              }
            >
              {t("Clear all")}
            </button>
          </div>
        )}
        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {t("Names and colours stay on this computer and are not sent to {portal}.", {
              portal: canvasPortal ? "Canvas" : "Daymap",
            })}
          </span>
        </div>
      </section>

      {!canvasPortal && (
        <>
      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("Refresh")}</span>
        </div>
        <p className="settings-copy">
          {t("Daymap checks for new tasks, messages and notices while the app is open.")}
        </p>
        <div className="settings-row">
          <div>
            <strong>{t("Dashboard refresh")}</strong>
            <span>{t("Choose how often the dashboard refreshes.")}</span>
          </div>
          <select
            className="settings-select"
            value={refreshMinutes}
            onChange={(event) => onRefreshMinutesChange(Number(event.target.value))}
            aria-label={t("Refresh interval")}
          >
            <option value={1}>{t("Every minute")}</option>
            <option value={5}>{t("Every 5 minutes")}</option>
            <option value={15}>{t("Every 15 minutes")}</option>
            <option value={30}>{t("Every 30 minutes")}</option>
            <option value={0}>{t("Manually")}</option>
          </select>
        </div>
        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {t("Refresh only runs while Daymap is open. You can also refresh from the top bar.")}
          </span>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("Overdue work")}</span>
        </div>
        <p className="settings-copy">
          {t("Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.")}
        </p>
        <div className="overdue-class-list" aria-label={t("Muted classes")}>
          {overdueSettings.mutedClasses.length === 0 ? (
            <span className="overdue-empty">{t("No classes muted yet.")}</span>
          ) : (
            overdueSettings.mutedClasses.map((name) => (
              <span className="overdue-class-chip" key={name}>
                {name}
                <button
                  type="button"
                  onClick={() => removeMutedClass(name)}
                  disabled={demo}
                  aria-label={t("Unmute {name}", { name })}
                >
                  <Icon name="close" size={11} />
                </button>
              </span>
            ))
          )}
        </div>
        <form
          className="overdue-add-row"
          onSubmit={(event) => {
            event.preventDefault();
            addMutedClass();
          }}
        >
          <input
            className="overdue-class-input"
            value={classInput}
            onChange={(event) => setClassInput(event.target.value)}
            list="overdue-class-options"
            placeholder={t("Class name or code")}
            aria-label={t("Class to mute")}
            disabled={demo}
          />
          <datalist id="overdue-class-options">
            {classOptions.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          <button
            type="submit"
            className="secondary-button"
            disabled={demo || !classInput.trim()}
          >
            {t("Mute class")}
          </button>
        </form>
        {overdueSettings.notOverdueTaskIds.length > 0 && (
          <div className="settings-row">
            <div>
              <strong>{t("Marked not overdue")}</strong>
              <span>
                {t("{count} task hidden locally", {
                  count: overdueSettings.notOverdueTaskIds.length,
                })}
              </span>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                onOverdueSettingsChange({ ...overdueSettings, notOverdueTaskIds: [] })
              }
              disabled={demo}
            >
              {t("Restore all")}
            </button>
          </div>
        )}
        {overdueSettingsError && (
          <p className="settings-update-error" role="alert">
            {overdueSettingsError}
          </p>
        )}
        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {t("These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.")}
          </span>
        </div>
      </section>
        </>
      )}

      {showTouchId && (
        <section className="settings-card">
          <div className="settings-card-title">
            <span>{t("Unlock")}</span>
          </div>
          <p className="settings-copy">
            {t("Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.", {
              biometric: biometricName,
            })}
          </p>
          <div className="settings-row">
            <div>
              <strong>{t("Require {biometric}", { biometric: biometricName })}</strong>
              <span>
                {touchIdEnabled
                  ? t("Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.", {
                      biometric: biometricName,
                      fallback:
                        updater.platform === "ios" ? t("passcode") : t("Mac password"),
                    })
                  : t("This account opens without the {biometric} prompt.", {
                      biometric: biometricName,
                    })}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={touchIdEnabled}
              aria-label={t("Require {biometric}", { biometric: biometricName })}
              className={`touch-id-switch ${touchIdEnabled ? "on" : ""}`}
              onClick={() => void toggleTouchId()}
              disabled={touchIdBusy}
            >
              <span />
            </button>
          </div>
          {touchIdError && (
            <p className="settings-update-error" role="alert">
              {touchIdError}
            </p>
          )}
          <div className="settings-note">
            <Icon name="info" size={13} />
            <span>
              {t("This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.", {
                keychain: keychainName,
              })}
            </span>
          </div>
        </section>
      )}

      {showSharing && (
        <section className="settings-card">
          <div className="settings-card-title">
            <span>{t("Paired devices")}</span>
          </div>
          <p className="settings-copy">
            {t("Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.", {
              device: thisDeviceName,
            })}
          </p>
          {pairedDevices.length > 0 && (
            <div className="pair-list">
              {pairedDevices.map((device) => (
                <div className="pair-device" key={device.id}>
                  <div className="pair-device-copy">
                    <strong>{device.name}</strong>
                    <span>
                      {device.lastSync
                        ? t("Last synced {time}.", {
                            time: syncLabel(device.lastSync),
                          })
                        : t("Paired. Changes follow once both apps are open.")}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => unlinkDevice(device)}
                  >
                    <Icon name="close" size={14} />
                    <span>{t("Unlink")}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
          {pairSession ? (
            <div className="pair-code">
              <span className="pair-code-label">
                {t("On the other device: Settings → Paired devices → Enter a code, then type")}
              </span>
              <strong className="pair-code-digits">{pairSession.code}</strong>
              <span className="pair-code-note">
                {t("The code stops working after two minutes, and both devices must be on this Wi-Fi.")}
              </span>
              <button type="button" className="secondary-button" onClick={stopPairingCode}>
                <Icon name="close" size={14} />
                <span>{t("Cancel")}</span>
              </button>
            </div>
          ) : pairEntryOpen ? (
            <div className="pair-entry">
              <input
                value={pairCodeInput}
                onChange={(event) =>
                  setPairCodeInput(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder={t("6-digit code")}
                aria-label={t("Pairing code")}
              />
              <button
                type="button"
                className="primary-button"
                onClick={() => void submitPairCode()}
                disabled={pairCodeInput.length !== 6 || pairBusy === "join"}
              >
                {pairBusy === "join" ? (
                  <span className="spinner" />
                ) : (
                  <Icon name="link" size={14} />
                )}
                <span>{t("Pair")}</span>
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setPairEntryOpen(false);
                  setPairCodeInput("");
                  setPairError(null);
                }}
              >
                <span>{t("Cancel")}</span>
              </button>
            </div>
          ) : (
            <div className="settings-row">
              <div>
                <strong>
                  {pairedDevices.length > 0
                    ? t("Pair another device")
                    : t("Pair with a code")}
                </strong>
                <span>{t("One device shows six digits, the other one types them in.")}</span>
              </div>
              <div className="pair-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => void showPairingCode()}
                  disabled={pairBusy !== null}
                >
                  <Icon name="sparkles" size={14} />
                  <span>{pairBusy === "host" ? t("Preparing…") : t("Show a code")}</span>
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setPairEntryOpen(true);
                    setPairError(null);
                    setPairNotice(null);
                  }}
                  disabled={pairBusy !== null}
                >
                  <Icon name="link" size={14} />
                  <span>{t("Enter a code")}</span>
                </button>
                {pairedDevices.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => void syncAccounts()}
                      disabled={accountsSyncing || pairBusy !== null}
                    >
                      <Icon name="refresh" size={14} />
                      <span>
                        {accountsSyncing ? t("Syncing accounts…") : t("Sync accounts")}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => void syncPairingNow()}
                      disabled={pairBusy !== null || accountsSyncing}
                    >
                      <Icon name="refresh" size={14} />
                      <span>{t("Sync now")}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
          {pairNotice && (
            <p className="settings-note">
              <Icon name="info" size={13} />
              <span>{pairNotice}</span>
            </p>
          )}
          {pairError && (
            <p className="settings-update-error" role="alert">
              {pairError}
            </p>
          )}
        </section>
      )}

      {showSharing && (
        <section className="settings-card">
          <div className="settings-card-title">
            <span>{t("Send once or use a file")}</span>
          </div>
          <p className="settings-copy">
            {t("Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.")}
          </p>
          <div className="settings-row">
            <div>
              <strong>{t("Send to another device")}</strong>
              <span>{t("Finds a device showing Receive, then sends this device's setup.")}</span>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => void sendConfiguration()}
              disabled={shareBusy !== null}
            >
              {shareBusy === "send" ? (
                <span className="spinner" />
              ) : (
                <Icon name="external" size={14} />
              )}
              <span>
                {shareBusy === "send" ? t("Looking…") : t("Send configuration")}
              </span>
            </button>
          </div>
          <div className="settings-row">
            <div>
              <strong>{t("Receive from another device")}</strong>
              <span>{t("Listens on your Wi-Fi and asks before replacing anything here.")}</span>
            </div>
            {shareBusy === "receive" ? (
              <button type="button" className="secondary-button" onClick={stopSharing}>
                <Icon name="close" size={14} />
                <span>{t("Stop")}</span>
              </button>
            ) : (
              <button
                type="button"
                className="secondary-button"
                onClick={() => void receiveConfiguration()}
                disabled={shareBusy !== null}
              >
                <Icon name="download" size={14} />
                <span>{t("Receive configuration")}</span>
              </button>
            )}
          </div>
          {incoming && (
            <div className="settings-update-available">
              <div className="settings-update-heading">
                <div>
                  <strong>
                    {t("Configuration from {from}", { from: incoming.from })}
                  </strong>
                  <span>
                    {t("Applying it replaces the colours, names and picture set on this device.")}
                  </span>
                  <span>{configContents(incoming)}</span>
                </div>
                <div className="session-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setIncoming(null);
                      setShareStatus(null);
                    }}
                  >
                    {t("Discard")}
                  </button>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={applyIncoming}
                  >
                    {t("Apply")}
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="settings-row">
            <div>
              <strong>{t("Export to a file")}</strong>
              <span>{t("Saves a JSON file you can move to another device.")}</span>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => void exportConfiguration()}
            >
              <Icon name="archive" size={14} />
              <span>{t("Export")}</span>
            </button>
          </div>
          <div className="settings-row">
            <div>
              <strong>{t("Import from a file")}</strong>
              <span>{t("Applies a configuration exported on another device.")}</span>
            </div>
            <div className="profile-photo-controls">
              <input
                ref={importInput}
                type="file"
                accept="application/json,.json"
                className="profile-photo-input"
                onChange={(event) => {
                  void importConfiguration(event.target.files?.[0]);
                  event.target.value = "";
                }}
                aria-label={t("Choose a configuration file")}
              />
              <button
                type="button"
                className="secondary-button"
                onClick={() => importInput.current?.click()}
              >
                <Icon name="download" size={14} />
                <span>{t("Choose file")}</span>
              </button>
            </div>
          </div>
          {shareStatus && (
            <p className="settings-update-status">
              <Icon name="check" size={13} />
              <span>{shareStatus}</span>
            </p>
          )}
          {shareError && (
            <p className="settings-update-error" role="alert">
              {shareError}
            </p>
          )}
          <div className="settings-note">
            <Icon name="info" size={13} />
            <span>
              {t("A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.")}
            </span>
          </div>
        </section>
      )}

      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("Updates")}</span>
          <span>{t("GITHUB RELEASES")}</span>
        </div>
        <div className="settings-row settings-update-row">
          <div>
            <strong>{t("Daymap {version}", { version: updater.currentVersion })}</strong>
            <span>
              {t("Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.")}
            </span>
          </div>
          <button
            type="button"
            className="secondary-button settings-update-button"
            onClick={() => void updater.checkForUpdates(true)}
            disabled={updater.checking || active}
          >
            {updater.checking ? (
              <span className="spinner" />
            ) : (
              <Icon name="refresh" size={14} />
            )}
            <span>
              {updater.checking ? t("Checking…") : t("Check for updates")}
            </span>
          </button>
        </div>

        <div className="settings-row">
          <div>
            <strong>{t("Update alerts")}</strong>
            <span>
              {t("Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.")}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={localProfile.updateAlerts}
            aria-label={t("Update alerts")}
            className={`settings-switch ${localProfile.updateAlerts ? "on" : ""}`}
            onClick={() =>
              onLocalProfileChange({
                ...localProfile,
                updateAlerts: !localProfile.updateAlerts,
              })
            }
          >
            <span />
          </button>
        </div>

        {available && (
          <div className="settings-update-available">
            <div className="settings-update-heading">
              <div>
                <strong>
                  {t("Version {version} is available", {
                    version: available.version,
                  })}
                </strong>
                <span>
                  {updater.downloading
                    ? t("Downloading to your Downloads folder.")
                    : updater.opening
                      ? t("Opening the installer. Daymap will quit.")
                      : updater.mobile
                        ? t("Open the release page in your browser to get it.")
                        : t("Download and open the installer from here.")}
                </span>
              </div>
              <button
                type="button"
                className="primary-button update-install-button"
                onClick={() => updater.requestDownload()}
                disabled={active}
              >
                {active ? (
                  <span className="spinner light" />
                ) : (
                  <Icon name="download" size={13} />
                )}
                <span>{actionLabel}</span>
              </button>
            </div>
            {active && percent !== null && (
              <div
                className="update-progress"
                role="progressbar"
                aria-label={t("Update download progress")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <span style={{ width: `${percent}%` }} />
              </div>
            )}
            <div className="settings-update-help">{installHelp}</div>
            {available.body && (
              <div className="settings-update-notes">{available.body}</div>
            )}
          </div>
        )}

        {!updater.available && updater.checked && !updater.checking && !updater.error && (
          <p className="settings-update-status">
            <Icon name="check" size={13} />
            <span>{t("You're on the latest version.")}</span>
          </p>
        )}

        {updater.error && (
          <p className="settings-update-error" role="alert">
            {updater.error}
          </p>
        )}

        <div className="settings-note">
          <Icon name="info" size={13} />
          <span>
            {available ? t("Your data stays in place.") : installHelp}
          </span>
        </div>
      </section>

      {showCaching && (
        <section className="settings-card">
          <div className="settings-card-title">
            <span>{t("Caching")}</span>
          </div>
          <p className="settings-copy">
            {t("Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.")}
          </p>
          <div className="settings-row">
            <div>
              <strong>{t("Cache content")}</strong>
              <span>
                {t("Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.")}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={cacheSettings.content}
              aria-label={t("Cache content")}
              className={`settings-switch ${cacheSettings.content ? "on" : ""}`}
              onClick={() => void toggleCache("content")}
              disabled={cacheSettingsBusy}
            >
              <span />
            </button>
          </div>
          <div className="settings-row">
            <div>
              <strong>{t("Cache contacts")}</strong>
              <span>{t("Staff and student names used for recipient search.")}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={cacheSettings.contacts}
              aria-label={t("Cache contacts")}
              className={`settings-switch ${cacheSettings.contacts ? "on" : ""}`}
              onClick={() => void toggleCache("contacts")}
              disabled={cacheSettingsBusy}
            >
              <span />
            </button>
          </div>
          <div className="settings-row">
            <div>
              <strong>{t("Cache files under 2 MB")}</strong>
              <span>
                {t("Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.")}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={cacheSettings.files}
              aria-label={t("Cache files under 2 MB")}
              className={`settings-switch ${cacheSettings.files ? "on" : ""}`}
              onClick={() => void toggleCache("files")}
              disabled={cacheSettingsBusy}
            >
              <span />
            </button>
          </div>
          {cacheSettingsError && (
            <p className="settings-update-error" role="alert">
              {cacheSettingsError}
            </p>
          )}
          <div className="settings-note">
            <Icon name="info" size={13} />
            <span>
              {t("With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.")}
            </span>
          </div>
        </section>
      )}

      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("Offline data")}</span>
        </div>
        <p className="settings-copy">
          {t("Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.")}
        </p>
        <div className="settings-row">
          <div>
            <strong>{t("Storage used")}</strong>
            <span>
              {cacheUsage
                ? [
                    formatBytes(cacheUsage.totalBytes),
                    t("on this device"),
                    cacheUsage.fileCount > 0
                      ? t("{count} cached file", { count: cacheUsage.fileCount })
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : t("Checking how much space the cache uses…")}
            </span>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t("Saved offline data")}</strong>
            <span>
              {t("Clear the saved copy of Daymap and Canvas data if it looks out of date.")}
            </span>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setConfirmClearCache(true)}
            disabled={clearingCache || demo}
          >
            <Icon name="archive" size={14} />
            <span>
              {clearingCache ? t("Clearing…") : t("Clear offline data")}
            </span>
          </button>
        </div>
        {cacheNotice && (
          <p className="settings-update-status">
            <Icon name="check" size={13} />
            <span>{cacheNotice}</span>
          </p>
        )}
        {cacheError && (
          <p className="settings-update-error" role="alert">
            {cacheError}
          </p>
        )}
      </section>

      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("Session")}</span>
        </div>
        <div className="session-actions">
          {!canvasPortal && (
            <button
              type="button"
              className="secondary-button"
              onClick={onOpenDaymap}
              disabled={!user.schoolCode}
            >
              <Icon name="external" size={14} />
              <span>{t("Open Daymap in browser")}</span>
            </button>
          )}
          {onSwitchPortal && !demo && (
            <button type="button" className="secondary-button" onClick={onSwitchPortal}>
              <Icon name="book" size={14} />
              <span>
                {canvasPortal ? t("Switch to Daymap") : t("Switch to Canvas")}
              </span>
            </button>
          )}
          <button
            type="button"
            className="danger-button"
            onClick={() => setConfirmSignOut(true)}
          >
            <Icon name={demo ? "sparkles" : "logout"} size={14} />
            <span>
              {demo
                ? t("Exit sample data")
                : guest
                  ? t("Sign out of guest")
                  : canvasPortal
                    ? t("Sign out of Canvas")
                    : t("Sign Out")}
            </span>
          </button>
        </div>
        <p className="settings-copy muted">
          {guest
            ? t("A guest session ends when you sign out or close the app. Nothing is saved.")
            : t("Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.")}
        </p>
      </section>

      {!demo && !guest && isTauri() && (
        <section className="settings-card">
          <div className="settings-card-title">
            <span>{t("Accounts")}</span>
            <span>{t("SWITCH WITHOUT SIGNING OUT")}</span>
          </div>
          <p className="settings-copy">
            {t("Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.", {
              biometric: biometricName,
            })}
          </p>
          {([
            { key: "daymap" as const, label: "Daymap", rows: daymapRows },
            { key: "canvas" as const, label: "Canvas", rows: canvasRows },
          ]).map((group) => (
            <div className="accounts-group" key={group.key}>
              <div className="accounts-group-title">
                <span>{group.label}</span>
                <button
                  type="button"
                  className="secondary-button accounts-add"
                  onClick={() => onAddAccount?.(group.key)}
                  disabled={accountsBusy}
                >
                  <Icon name="plus" size={13} />
                  <span>{t("Add {portal} account", { portal: group.label })}</span>
                </button>
              </div>
              {group.rows.length === 0 && (
                <p className="settings-copy muted">
                  {t("No saved {portal} accounts.", { portal: group.label })}
                </p>
              )}
              {group.rows.map((row) => (
                <div
                  className={`accounts-row ${row.needsSignIn ? "needs-sign-in" : ""}`}
                  key={row.id}
                >
                  <div className="accounts-row-copy">
                    <strong>{row.name}</strong>
                    <span>
                      {row.detail || group.label}
                      {row.needsSignIn ? ` · ${t("Sign in needed")}` : ""}
                    </span>
                  </div>
                  {row.needsSignIn ? (
                    <span className="pill">{t("SIGN IN NEEDED")}</span>
                  ) : (
                    row.active && <span className="pill signed-in">{t("OPEN")}</span>
                  )}
                  {row.needsSignIn ? (
                    <button
                      type="button"
                      className="secondary-button"
                      disabled={accountsBusy || !onSignInAccount}
                      onClick={() => onSignInAccount?.(group.key, row.id)}
                    >
                      <span>{t("Sign in")}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.biometric}
                        aria-label={t("Require {biometric} for {name}", {
                          biometric: biometricName,
                          name: row.name,
                        })}
                        title={t("Require {biometric} for {name}", {
                          biometric: biometricName,
                          name: row.name,
                        })}
                        className={`settings-switch compact ${row.biometric ? "on" : ""}`}
                        disabled={accountsBusy || !onToggleBiometric}
                        onClick={() =>
                          void runAccountAction(async () => {
                            await onToggleBiometric?.(group.key, row.id, !row.biometric);
                          })
                        }
                      >
                        <span />
                      </button>
                      {!row.active && (
                        <button
                          type="button"
                          className="secondary-button"
                          disabled={accountsBusy || !onSwitchAccount}
                          onClick={() =>
                            void runAccountAction(async () => {
                              await onSwitchAccount?.(group.key, row.id);
                            })
                          }
                        >
                          <span>{t("Switch")}</span>
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    className="danger-button"
                    disabled={accountsBusy || !onRemoveAccount}
                    onClick={() =>
                      void runAccountAction(async () => {
                        await onRemoveAccount?.(group.key, row.id);
                      })
                    }
                  >
                    <Icon name="logout" size={13} />
                    <span>{row.active ? t("Sign out") : t("Remove")}</span>
                  </button>
                </div>
              ))}
            </div>
          ))}
          {accountsError && (
            <p className="settings-update-error" role="alert">
              {accountsError}
            </p>
          )}
          <div className="settings-note">
            <Icon name="info" size={13} />
            <span>
              {t("Signing out removes only that account. Other saved accounts stay signed in.")}
            </span>
          </div>
        </section>
      )}

      {!canvasPortal && (
      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("Reset saved data")}</span>
        </div>
        <p className="settings-copy">
          {t("Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.")}
        </p>
        <div className="settings-row">
          <div>
            <strong>{t("Keychain and offline cache")}</strong>
            <span>{t("Signs you out and clears saved tokens plus cached Daymap data.")}</span>
          </div>
          <button
            type="button"
            className="danger-button"
            onClick={() => {
              setClearAllError(null);
              setConfirmClearAll(true);
            }}
            disabled={clearingAll || demo}
          >
            <Icon name="archive" size={14} />
            <span>{clearingAll ? t("Clearing…") : t("Clear all data")}</span>
          </button>
        </div>
        {clearAllError && (
          <p className="settings-update-error" role="alert">
            {clearAllError}
          </p>
        )}
      </section>
      )}

      <section className="settings-card">
        <div className="settings-card-title">
          <span>{t("About")}</span>
        </div>
        <strong className="about-title">
          {t("Daymap for {platform} {version}", {
            platform: aboutPlatform,
            version: updater.currentVersion,
          })}
        </strong>
        <p className="settings-copy">
          {t("An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.")}
        </p>
      </section>

      {confirmClearCache && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmClearCache(false);
          }}
        >
          <div className="modal-card confirm-modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <h2>{t("Clear offline data?")}</h2>
                <p>
                  {t("Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.")}
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <span />
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setConfirmClearCache(false)}
                >
                  {t("Cancel")}
                </button>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => void clearCache()}
                >
                  {t("Clear cache")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmClearAll && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !clearingAll) {
              setConfirmClearAll(false);
            }
          }}
        >
          <div className="modal-card confirm-modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <h2>{t("Clear keychain and cache?")}</h2>
                <p>
                  {t("This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.")}
                </p>
              </div>
            </div>
            {clearAllError && (
              <p className="settings-update-error" role="alert">
                {clearAllError}
              </p>
            )}
            <div className="modal-footer">
              <span />
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setConfirmClearAll(false)}
                  disabled={clearingAll}
                >
                  {t("Cancel")}
                </button>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => void clearEverything()}
                  disabled={clearingAll}
                >
                  {clearingAll ? t("Clearing…") : t("Clear keychain and cache")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmSignOut && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmSignOut(false);
          }}
        >
          <div className="modal-card confirm-modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <h2>
                  {demo
                    ? t("Exit sample data?")
                    : guest
                      ? t("Sign out of guest?")
                      : canvasPortal
                        ? t("Sign out of Canvas?")
                        : t("Sign out of Daymap?")}
                </h2>
                <p>
                  {demo
                    ? t("This will close the sample dashboard.")
                    : guest
                      ? t("Your guest session will end and nothing is kept.")
                      : t("This account's saved sign-in will be removed. Other saved accounts stay signed in.")}
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <span />
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setConfirmSignOut(false)}
                >
                  {t("Cancel")}
                </button>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => {
                    setConfirmSignOut(false);
                    onSignOut();
                  }}
                >
                  {demo ? t("Exit preview") : t("Sign Out")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PersonColourRow({
  name,
  meta,
  colour,
  onPick,
}: {
  name: string;
  meta?: string | null;
  colour: string;
  onPick: (colour: string) => void;
}) {
  return (
    <div className="sender-colour-row">
      <span className="sender-colour-name">
        <span
          className="sender-tag"
          style={{ background: colour || "var(--subtle)" }}
          aria-hidden="true"
        />
        <span className="person-colour-copy">
          {name}
          {meta && <small>{meta}</small>}
        </span>
      </span>
      <ColourSwatches
        label={t("Colour for {name}", { name })}
        value={colour}
        onPick={onPick}
      />
    </div>
  );
}
