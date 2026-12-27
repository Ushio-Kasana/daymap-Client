import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { open as openDialog, save as saveDialog } from "@tauri-apps/plugin-dialog";
import { errorText, invoke, isTauri, listen, openExternal } from "../api";
import {
  buildDeviceConfigDocument,
  configSignature,
  parseConfig,
} from "../configShare";
import { canvasKey, type AccountsState } from "../accounts";
import {
  heldSyncDocument,
  loadSyncRevision,
  saveSyncRevision,
  setSyncDocument,
  type ReceivedDocument,
} from "../pairing";
import {
  createCanvasPreviewCourseFiles,
  createCanvasPreviewDashboard,
  createCanvasPreviewMyFiles,
  createCanvasPreviewThread,
} from "../canvasDemo";
import { stripHtml } from "../dates";
import { formatDateTime, formatNumber, t } from "../i18n";
import {
  THEME_OPTIONS,
  activeGradient,
  customThemeAccent,
  customThemeBase,
  customThemeGradient,
  customThemeSurface,
  isGradientTheme,
} from "../appearance";
import { Icon, type IconName } from "../icons";
import {
  avatarSource,
  classNameFor,
  classTintFor,
  emptyLocalProfile,
  localNameFor,
  loadCanvasConfig,
  loadCanvasSeparateAppearance,
  loadCanvasSeparateFlag,
  loadSharedAppearance,
  saveCanvasConfig,
  saveCanvasSeparateAppearance,
  saveCanvasSeparateFlag,
  saveLocalProfile,
  saveSharedAppearance,
  senderColour,
  withSenderColour,
} from "../localProfile";
import type { UpdaterController } from "../updater";
import { useNarrowScreen } from "../useNarrowScreen";
import { hideNativeTabBar, supportsNativeTabBar } from "../nativeTabBar";
import { ColourSwatches } from "./ColourSwatches";
import { FileTypeBadge } from "./FileTypeBadge";
import { Settings } from "./Settings";
import { ProfileSwitcher } from "./ProfileSwitcher";
import type {
  AssessmentTask,
  CanvasAccount,
  CanvasAnnouncement,
  CanvasConversation,
  CanvasCourseSummary,
  CanvasDashboard,
  CanvasFile,
  CanvasTask,
  CanvasThread,
  DaymapMessage,
  DaymapUser,
  LocalProfile,
  OverdueSettings,
  TaskGrouping,
  TaskSort,
} from "../types";

type CanvasSection =
  | "overview"
  | "tasks"
  | "messages"
  | "notices"
  | "timetable"
  | "courses"
  | "files";

/// Canvas has no timetable of its own: it has a calendar of events and due
/// dates. The Timetable page is therefore only offered when the account
/// actually has dated events, which an online-only course often does not.
const NAV: Array<{ id: CanvasSection; label: string; icon: IconName }> = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
  { id: "messages", label: "Messages", icon: "messages" },
  { id: "notices", label: "Notices", icon: "notices" },
  { id: "timetable", label: "Timetable", icon: "timetable" },
  { id: "courses", label: "Courses", icon: "book" },
  { id: "files", label: "Files", icon: "paperclip" },
];

type CanvasPage = CanvasSection | "appearance" | "settings";

const TITLES: Record<CanvasPage, string> = {
  overview: "Overview",
  tasks: "Tasks",
  messages: "Messages",
  notices: "Notices",
  timetable: "Timetable",
  courses: "Courses",
  files: "Files",
  appearance: "Appearance",
  settings: "Settings",
};


// Dates and times follow the interface language, so they are formatted at
// call time instead of through formatters fixed at module load.
function formatDayShort(date: Date): string {
  return formatDateTime(date, { weekday: "short", day: "numeric", month: "short" });
}

function formatClock(date: Date): string {
  return formatDateTime(date, { hour: "numeric", minute: "2-digit" });
}

function formatWeekdayShort(date: Date): string {
  return formatDateTime(date, { weekday: "short" });
}

function parseWhen(value?: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeek(date: Date): Date {
  const start = startOfDay(date);
  const offset = (start.getDay() + 6) % 7;
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() - offset);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function sameDay(left: Date | null, right: Date | null): boolean {
  return Boolean(
    left &&
      right &&
      left.getFullYear() === right.getFullYear() &&
      left.getMonth() === right.getMonth() &&
      left.getDate() === right.getDate(),
  );
}

function relative(value?: string | null): string {
  const date = parseWhen(value);
  if (!date) return "";
  const days = Math.round(
    (startOfDay(date).getTime() - startOfDay(new Date()).getTime()) / 86_400_000,
  );
  if (days === 0) return formatClock(date);
  if (days === -1) return t("Yesterday");
  if (days === 1) return t("Tomorrow");
  return formatDayShort(date);
}

function dueLabel(value?: string | null): string {
  const due = parseWhen(value);
  if (!due) return t("No due date");
  const days = Math.round(
    (startOfDay(due).getTime() - startOfDay(new Date()).getTime()) / 86_400_000,
  );
  if (days === 0) return t("Due today, {time}", { time: formatClock(due) });
  if (days === 1) return t("Due tomorrow, {time}", { time: formatClock(due) });
  return t("Due {date}", { date: formatDayShort(due) });
}

function dueShort(value?: string | null): string {
  const due = parseWhen(value);
  if (!due) return t("No due date");
  const days = Math.round(
    (startOfDay(due).getTime() - startOfDay(new Date()).getTime()) / 86_400_000,
  );
  if (days === 0) return t("Today");
  if (days === 1) return t("Tomorrow");
  if (days === -1) return t("Yesterday");
  return formatDayShort(due);
}

function stampLabel(value?: string | null): string {
  const date = parseWhen(value);
  if (!date) return "";
  if (sameDay(date, new Date())) {
    return t("Today, {time}", { time: formatClock(date) });
  }
  return t("{date}, {time}", { date: formatDayShort(date), time: formatClock(date) });
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "C";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function personName(profile: LocalProfile, name: string): string {
  return localNameFor(profile, name) || name;
}

function courseName(profile: LocalProfile, name: string, code?: string | null): string {
  return classNameFor(profile, name, code) || name;
}

function isOverdue(task: CanvasTask): boolean {
  if (task.submitted || task.graded) return false;
  const due = parseWhen(task.dueAt);
  return Boolean(due && due.getTime() < Date.now());
}

function dueWithin(task: CanvasTask, days: number): boolean {
  if (task.submitted || task.graded) return false;
  const due = parseWhen(task.dueAt);
  if (!due) return false;
  const now = Date.now();
  return due.getTime() >= now && due.getTime() <= now + days * 86_400_000;
}

function taskStatusLabel(task: CanvasTask): string {
  if (task.graded) return t("Graded");
  if (task.missing) return t("Missing — Canvas has no submission");
  if (isOverdue(task)) return t("Overdue — not submitted");
  if (task.submitted) return t("Submitted");
  return t("Work has not been received");
}

/// Canvas tasks carry a due date rather than a lesson, so the list groups them
/// by the day they are owed instead of showing one long column of dates.
function dueBucket(task: CanvasTask): string {
  const due = parseWhen(task.dueAt);
  if (!due) return "No due date";
  if (isOverdue(task)) return "Overdue";
  const days = Math.round(
    (startOfDay(due).getTime() - startOfDay(new Date()).getTime()) / 86_400_000,
  );
  if (days < 0) return "Handed in";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return "This week";
  return "Later";
}

const DUE_BUCKETS = [
  "Overdue",
  "Today",
  "Tomorrow",
  "This week",
  "Later",
  "Handed in",
  "No due date",
];

/// The list groups tasks by day, so a row in Today or Tomorrow shows the time
/// rather than repeating the heading.
function dueInList(task: CanvasTask): string {
  const due = parseWhen(task.dueAt);
  if (!due) return t("No date");
  const bucket = dueBucket(task);
  return bucket === "Today" || bucket === "Tomorrow"
    ? formatClock(due)
    : dueShort(task.dueAt);
}

function taskStatusTint(task: CanvasTask): string {
  if (task.graded) return "#1d8a55";
  if (task.missing || isOverdue(task)) return "#d94047";
  return "#2e66de";
}

function submissionLabel(task: CanvasTask): string {
  const names: Record<string, string> = {
    online_upload: t("File upload"),
    online_text_entry: t("Text entry"),
    online_url: t("Website URL"),
    online_quiz: t("Canvas quiz"),
    media_recording: t("Media recording"),
    student_annotation: t("Annotation"),
    none: t("Nothing to hand in"),
  };
  const labels = task.submissionTypes.map((type) => names[type] ?? type.replace(/_/g, " "));
  return labels.length === 0 ? t("Nothing to hand in") : labels.join(", ");
}

function fileSizeLabel(size: number): string {
  if (size >= 1_048_576) {
    return `${formatNumber(size / 1_048_576, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} MB`;
  }
  return `${formatNumber(Math.max(1, Math.round(size / 1024)))} KB`;
}

/// Canvas reports a full MIME type; a short kind reads better in a list.
function fileKindLabel(file: CanvasFile): string {
  const type = file.contentType ?? "";
  if (type.startsWith("image/")) return t("Image");
  if (type.startsWith("video/")) return t("Video");
  if (type.startsWith("audio/")) return t("Audio");
  if (type === "application/pdf") return t("PDF");
  if (type === "text/csv") return t("CSV spreadsheet");
  if (type.includes("wordprocessingml")) return t("Word document");
  if (type.includes("spreadsheetml")) return t("Excel spreadsheet");
  if (type.includes("presentationml")) return t("PowerPoint slides");
  if (type.startsWith("text/")) return t("Text file");
  const extension = file.name.split(".").pop();
  return extension ? extension.toUpperCase() : t("File");
}

function CanvasDetailRow({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong className={danger ? "danger-text" : ""}>{value}</strong>
    </div>
  );
}

function scoreLabel(task: CanvasTask): string | null {
  if (task.score == null) return null;
  if (task.points == null) return formatNumber(task.score);
  return `${formatNumber(task.score)} / ${formatNumber(task.points)}`;
}

export function CanvasApp({
  account,
  preview = false,
  onPreviewToggle,
  onSignOut,
  onSwitchPortal,
  onUpdateCanvasToken,
  shareUser,
  guest = false,
  updater,
  overdueSettings,
  overdueSettingsError,
  onOverdueSettingsChange,
  accounts,
  onSwitchAccount,
  onRemoveAccount,
  onAddAccount,
  onSignInAccount,
  onToggleBiometric,
}: {
  account: CanvasAccount;
  /// Preview mode runs the whole portal on invented sample data: nothing is
  /// sent to Canvas, and no token or saved session is involved.
  preview?: boolean;
  onPreviewToggle: () => void;
  onSignOut: () => void;
  /// Present when a Daymap session is also connected, so the user can switch
  /// between the two portals without signing out.
  onSwitchPortal?: () => void;
  /// Opens the Canvas token form for this account's address so a rejected or
  /// expired token can be replaced without signing out.
  onUpdateCanvasToken?: (instance: string) => void;
  /// The signed-in Daymap account whose appearance Canvas shares by default.
  shareUser?: DaymapUser | null;
  /// True while this Canvas account is a guest session that saves nothing.
  guest?: boolean;
  updater: UpdaterController;
  overdueSettings: OverdueSettings;
  overdueSettingsError: string | null;
  onOverdueSettingsChange: (settings: OverdueSettings) => void;
  accounts: AccountsState;
  onSwitchAccount: (portal: "daymap" | "canvas", id: string) => Promise<void>;
  onRemoveAccount: (portal: "daymap" | "canvas", id: string) => Promise<void>;
  onAddAccount: (portal: "daymap" | "canvas") => void;
  onSignInAccount: (portal: "daymap" | "canvas", id: string) => void;
  onToggleBiometric: (
    portal: "daymap" | "canvas",
    id: string,
    enabled: boolean,
  ) => Promise<void>;
}) {
  const [dashboard, setDashboard] = useState<CanvasDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [section, setSection] = useState<CanvasPage>("overview");
  const [taskFocus, setTaskFocus] = useState<string | null>(null);
  const [taskFilterPreset, setTaskFilterPreset] = useState<TaskFilter | null>(null);
  const [conversationFocus, setConversationFocus] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const narrow = useNarrowScreen();

  // The native iOS tab bar belongs to Daymap's sections. Canvas uses the CSS
  // bar, so hide the native one and let the CSS bar show when switching here.
  useEffect(() => {
    if (!supportsNativeTabBar()) return;
    delete document.documentElement.dataset.nativeTabbar;
    void hideNativeTabBar();
  }, []);

  // The shared appearance and Canvas's separate appearance both live at device
  // level, so Canvas keeps Daymap's look even when only Canvas is signed in on
  // this phone, and a paired device can carry both portals' settings.
  const canShare = !preview;
  // A guest session never loads a saved profile: names, colours, backgrounds
  // and photos stay at their defaults, and edits stay in memory.
  const [canvasProfile, setCanvasProfile] = useState<LocalProfile>(() =>
    preview || guest ? emptyLocalProfile() : loadCanvasSeparateAppearance(),
  );
  const [separateAppearance, setSeparateAppearance] = useState<boolean>(() =>
    preview || guest ? false : loadCanvasSeparateFlag(),
  );
  const [sharedProfile, setSharedProfile] = useState<LocalProfile>(() =>
    canShare && !guest ? loadSharedAppearance() : emptyLocalProfile(),
  );
  useEffect(() => {
    if (preview || guest) {
      setCanvasProfile(emptyLocalProfile());
      setSeparateAppearance(false);
      setSharedProfile(emptyLocalProfile());
      return;
    }
    setCanvasProfile(loadCanvasSeparateAppearance());
    setSeparateAppearance(loadCanvasSeparateFlag());
    if (canShare) setSharedProfile(loadSharedAppearance());
  }, [account, preview, canShare, guest]);
  const profile =
    canShare && !separateAppearance ? sharedProfile : canvasProfile;
  const changeProfile = useCallback(
    (next: LocalProfile) => {
      if (guest) {
        // A guest session saves nothing on this device.
        if (canShare && !separateAppearance) setSharedProfile(next);
        else setCanvasProfile(next);
        return;
      }
      if (canShare && !separateAppearance) {
        setSharedProfile(next);
        saveSharedAppearance(next);
        if (shareUser) saveLocalProfile(shareUser, false, next);
      } else {
        setCanvasProfile(next);
        saveCanvasSeparateAppearance(next);
      }
    },
    [canShare, shareUser, separateAppearance, guest],
  );
  // Turning separation on starts Canvas from what it shows now, so the two
  // portals only differ once the user changes something here.
  const toggleSeparateAppearance = useCallback(
    (separate: boolean) => {
      if (!canShare) return;
      if (separate) {
        setCanvasProfile(profile);
        if (!guest && !preview) saveCanvasSeparateAppearance(profile);
      } else {
        setSharedProfile(guest ? sharedProfile : loadSharedAppearance());
      }
      setSeparateAppearance(separate);
      if (!guest && !preview) saveCanvasSeparateFlag(separate);
    },
    [canShare, profile, guest, preview, sharedProfile],
  );
  // Re-read the stored appearance after a shared configuration is applied.
  const reloadAppearance = useCallback(() => {
    if (preview || guest) {
      setCanvasProfile(emptyLocalProfile());
      setSeparateAppearance(false);
      setSharedProfile(emptyLocalProfile());
      return;
    }
    setCanvasProfile(loadCanvasSeparateAppearance());
    setSeparateAppearance(loadCanvasSeparateFlag());
    setSharedProfile(loadSharedAppearance());
  }, [preview, guest]);

  // Pairing keeps both portals' settings in step with a linked device: the
  // shared Daymap appearance, the overdue rules and Canvas's own appearance.
  const syncState = useRef({ signature: "", revision: 0 });
  const [syncReady, setSyncReady] = useState(false);
  useEffect(() => {
    if (!isTauri() || preview || guest || !syncReady) return;
    const shared = loadSharedAppearance();
    const canvas = loadCanvasConfig();
    const signature = configSignature(shared, overdueSettings, canvas);
    const previous = syncState.current;
    const first = previous.signature === "";
    if (!first && previous.signature === signature) return;
    const stored = first ? loadSyncRevision("shared") : 0;
    const revision = first
      ? stored > 0
        ? stored
        : Date.now()
      : Math.max(Date.now(), previous.revision + 1);
    syncState.current = { signature, revision };
    saveSyncRevision("shared", revision);
    const timer = window.setTimeout(() => {
      void setSyncDocument(
        "shared",
        buildDeviceConfigDocument(shared, overdueSettings),
        revision,
      ).catch(() => {});
    }, 600);
    return () => window.clearTimeout(timer);
  }, [profile, overdueSettings, preview, guest, syncReady]);

  const applySyncedConfiguration = useCallback(
    (document: string, updatedAt: number) => {
      try {
        const contents = parseConfig(document);
        const canvas = contents.canvas ?? loadCanvasConfig();
        syncState.current = {
          signature: configSignature(
            contents.profile,
            contents.settings ?? overdueSettings,
            canvas,
          ),
          revision: updatedAt,
        };
        saveSyncRevision("shared", updatedAt);
        saveSharedAppearance(contents.profile);
        if (contents.settings) onOverdueSettingsChange(contents.settings);
        if (contents.canvas) {
          saveCanvasConfig(contents.canvas);
          setSeparateAppearance(contents.canvas.separate);
          setCanvasProfile(contents.canvas.profile);
        }
        setSharedProfile(contents.profile);
      } catch {
        // An unreadable configuration is ignored rather than applied empty.
      }
    },
    [overdueSettings, onOverdueSettingsChange],
  );

  // Register first, then read back what the service already holds, so a
  // configuration that arrived before this screen mounted is not missed.
  useEffect(() => {
    if (!isTauri() || preview || guest) return;
    let disposed = false;
    let unlisten: (() => void) | null = null;
    const currentRevision = () =>
      Math.max(syncState.current.revision, loadSyncRevision("shared"));
    void (async () => {
      try {
        const off = await listen<ReceivedDocument>("pair-config-received", (event) => {
          if (disposed) return;
          const received = event.payload;
          if (received.updatedAt <= currentRevision()) return;
          applySyncedConfiguration(received.document, received.updatedAt);
        });
        if (disposed) {
          off();
          return;
        }
        unlisten = off;
      } catch {
        // Reading the held document below still catches what has arrived.
      }
      try {
        const held = await heldSyncDocument();
        if (!disposed && held && held.document && held.updatedAt > currentRevision()) {
          applySyncedConfiguration(held.document, held.updatedAt);
        }
      } catch {
        // Nothing held to read back.
      }
      if (!disposed) setSyncReady(true);
    })();
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [preview, guest, applySyncedConfiguration]);
  const settingsUser = useMemo<DaymapUser>(
    () => ({
      schoolCode: "canvas",
      username: account.name.trim() || account.instance,
      firstname: account.name.trim() || account.instance,
      surname: "",
    }),
    [account],
  );
  const settingsTasks = useMemo<AssessmentTask[]>(() => {
    const courses = new Map<string, { name: string; code: string }>();
    for (const course of dashboard?.courses ?? []) {
      courses.set(course.name, { name: course.name, code: course.code ?? "" });
    }
    for (const task of dashboard?.tasks ?? []) {
      if (task.courseName && !courses.has(task.courseName)) {
        courses.set(task.courseName, { name: task.courseName, code: "" });
      }
    }
    return [...courses.values()].map((course, index) => ({
      id: index + 1,
      name: course.name,
      className: course.name,
      classCode: course.code || null,
      overdue: false,
      graded: false,
      marked: false,
    }));
  }, [dashboard]);
  const settingsMessages = useMemo<DaymapMessage[]>(() => {
    const people = new Set<string>();
    for (const conversation of dashboard?.conversations ?? []) {
      for (const person of conversation.people) {
        const name = person.trim();
        if (name) people.add(name);
      }
    }
    return [...people].map((name, index) => ({
      id: index,
      subject: "",
      senderName: name,
      threadCount: 1,
      hasAttachments: false,
      read: true,
      priority: 0,
    }));
  }, [dashboard]);

  const activeThemeGradient = useMemo(
    () =>
      isGradientTheme(profile.theme)
        ? activeGradient(profile.theme, profile.customTheme, profile.gradientPresets)
        : null,
    [profile.theme, profile.customTheme, profile.gradientPresets],
  );

  // Apply the same theme and text settings Daymap uses, so the Canvas portal
  // looks and scales like the rest of the app.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (profile.theme) root.dataset.theme = profile.theme;
    else delete root.dataset.theme;
    root.dataset.density = profile.density;
    root.dataset.textSize = profile.textSize;
    root.dataset.font = profile.font;
    if (profile.reduceMotion) root.dataset.reduceMotion = "true";
    else delete root.dataset.reduceMotion;
    if (profile.reduceTransparency) root.dataset.reduceTransparency = "true";
    else delete root.dataset.reduceTransparency;
    const surface = activeThemeGradient
      ? customThemeSurface(activeThemeGradient)
      : null;
    if (surface) root.dataset.surface = surface;
    else delete root.dataset.surface;
    const accent =
      profile.accent ||
      (activeThemeGradient && surface
        ? customThemeAccent(activeThemeGradient, surface)
        : "");
    if (accent) {
      root.style.setProperty("--accent", accent);
      root.style.setProperty(
        "--accent-soft",
        `color-mix(in srgb, ${accent} 16%, transparent)`,
      );
    } else {
      root.style.removeProperty("--accent");
      root.style.removeProperty("--accent-soft");
    }
  }, [
    activeThemeGradient,
    profile.theme,
    profile.accent,
    profile.density,
    profile.textSize,
    profile.font,
    profile.reduceMotion,
    profile.reduceTransparency,
  ]);

  const themePreset = THEME_OPTIONS.find(
    (option) => option.id === profile.theme && option.colour,
  );
  const themeCanvas = activeThemeGradient
    ? {
        image: customThemeGradient(activeThemeGradient),
        base: customThemeBase(activeThemeGradient),
        blur: activeThemeGradient.blur,
      }
    : themePreset
      ? { image: themePreset.gradient, base: themePreset.base, blur: 0 }
      : null;
  const hasBackground = Boolean(profile.background || profile.backgroundImage);
  const backgroundClass = [
    profile.sidebarCollapsed ? "sidebar-collapsed" : "",
    themeCanvas ? "theme-gradient" : "",
    hasBackground ? "has-background" : "",
    !profile.backgroundImage && profile.background ? `bg-${profile.background}` : "",
    hasBackground && profile.backgroundFull ? "full-background" : "",
    hasBackground && profile.backgroundBlur ? "blurred-background" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const backgroundPhoto = profile.backgroundImage
    ? {
        backgroundImage: `linear-gradient(color-mix(in srgb, var(--bg) ${profile.backgroundDim}%, transparent), color-mix(in srgb, var(--bg) ${profile.backgroundDim}%, transparent)), url("${profile.backgroundImage}")`,
        backgroundSize: profile.backgroundFit,
        backgroundPosition: "center",
        filter: profile.backgroundBlur
          ? `blur(${profile.backgroundBlur}px)`
          : undefined,
      }
    : null;

  // Paint the saved Canvas dashboard first, so the portal opens offline and
  // fills in fresh data when the live request arrives.
  useEffect(() => {
    if (preview) return;
    let cancelled = false;
    setDashboard(null);
    void invoke<CanvasDashboard | null>("canvas_cached_dashboard")
      .then((cached) => {
        if (cancelled || !cached) return;
        setDashboard((current) => current ?? cached);
      })
      .catch(() => {
        // A missing cache is normal on a first run.
      });
    return () => {
      cancelled = true;
    };
  }, [account, preview]);

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) {
        setLoading(true);
        setDashboard(null);
      }
      setError(null);
      if (preview) {
        setDashboard(createCanvasPreviewDashboard(account));
        setLoading(false);
        return;
      }
      try {
        setDashboard(await invoke<CanvasDashboard>("canvas_dashboard"));
      } catch (cause) {
        setError(errorText(cause));
      } finally {
        setLoading(false);
      }
    },
    [account, preview],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const hasEvents = (dashboard?.events.length ?? 0) > 0;
  const nav = useMemo(
    () => NAV.filter((item) => item.id !== "timetable" || hasEvents),
    [hasEvents],
  );

  // Without dated events there is no timetable to show, so a restored section
  // falls back to Overview rather than an empty page.
  useEffect(() => {
    if (section === "timetable" && !hasEvents) setSection("overview");
  }, [section, hasEvents]);

  const overdue = dashboard?.tasks.filter(isOverdue).length ?? 0;
  const unread = dashboard?.conversations.filter((item) => item.unread).length ?? 0;
  const accountName = dashboard?.account.name ?? account.name;
  const instance = dashboard?.account.instance ?? account.instance;
  const displayName = profile.displayName.trim() || accountName;
  const avatarPhoto = avatarSource(profile);
  const tokenRejected = error?.includes("rejected the access token") ?? false;

  const openTask = (id: string) => {
    setTaskFocus(id);
    setTaskFilterPreset(null);
    setSection("tasks");
  };
  const openTasks = (filter: TaskFilter) => {
    setTaskFocus(null);
    setTaskFilterPreset(filter);
    setSection("tasks");
  };
  const openConversation = (id: string) => {
    setConversationFocus(id);
    setSection("messages");
  };
  const updateConversation = useCallback(
    (id: string, patch: Partial<CanvasConversation>) => {
      setDashboard((current) =>
        current
          ? {
              ...current,
              conversations: current.conversations.map((item) =>
                item.id === id ? { ...item, ...patch } : item,
              ),
            }
          : current,
      );
    },
    [],
  );
  const switchSection = (next: CanvasPage) => {
    setTaskFilterPreset(null);
    setSection(next);
  };

  const headerActions: ReactNode = (
    <div className="phone-header-actions">
      {preview && <span className="sample-pill">{t("SAMPLE DATA")}</span>}
      {!preview && !guest ? (
        <button
          type="button"
          className="phone-profile-button"
          onClick={() => setSwitcherOpen(true)}
          title={t("Switch profile")}
          aria-label={t("Switch profile")}
        >
          <span
            className="avatar phone-avatar"
            style={profile.avatarColour ? { background: profile.avatarColour } : undefined}
          >
            {avatarPhoto ? (
              <img className="avatar-photo" src={avatarPhoto} alt="" />
            ) : (
              initials(displayName)
            )}
          </span>
          <span className="phone-profile-swap" aria-hidden="true">
            <Icon name="swap" size={10} strokeWidth={2.4} />
          </span>
        </button>
      ) : (
        <div
          className="avatar phone-avatar"
          style={profile.avatarColour ? { background: profile.avatarColour } : undefined}
        >
          {avatarPhoto ? (
            <img className="avatar-photo" src={avatarPhoto} alt="" />
          ) : (
            initials(displayName)
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className={`app-shell canvas-app ${backgroundClass}`}>
      {backgroundPhoto && (
        <div className="background-photo" aria-hidden="true" style={backgroundPhoto} />
      )}
      {themeCanvas && (
        <div
          className="theme-canvas"
          aria-hidden="true"
          style={{
            backgroundImage: themeCanvas.image,
            backgroundColor: themeCanvas.base,
            filter: themeCanvas.blur ? `blur(${themeCanvas.blur}px)` : undefined,
          }}
        />
      )}
      <aside className="sidebar">
        <div className="account-block">
          <div
            className="avatar"
            style={profile.avatarColour ? { background: profile.avatarColour } : undefined}
          >
            {avatarPhoto ? (
              <img className="avatar-photo" src={avatarPhoto} alt="" />
            ) : (
              initials(displayName)
            )}
          </div>
          <div className="account-copy">
            <strong title={displayName}>{displayName}</strong>
            <span title={instance}>{preview ? t("Sample data") : `Canvas · ${instance}`}</span>
          </div>
          {preview && <span className="demo-pill">{t("PREVIEW")}</span>}
          {guest && <span className="demo-pill guest-pill">{t("GUEST")}</span>}
        </div>

        <nav className="nav-list" aria-label={t("Canvas navigation")}>
          {nav.map((item) => {
            const badge =
              item.id === "tasks" ? overdue : item.id === "messages" ? unread : 0;
            const label = t(item.label);
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-row ${section === item.id ? "active" : ""}`}
                onClick={() => switchSection(item.id)}
                aria-label={label}
                title={label}
                aria-current={section === item.id ? "page" : undefined}
              >
                <Icon name={item.icon} size={19} />
                <span>{label}</span>
                {profile.showBadges && badge > 0 && (
                  <b className={`badge ${item.id === "tasks" ? "red" : "blue"}`}>
                    {formatNumber(badge)}
                  </b>
                )}
              </button>
            );
          })}
        </nav>

        <div className="nav-settings">
          <button
            type="button"
            className={`nav-row nav-appearance ${section === "appearance" ? "active" : ""}`}
            onClick={() => switchSection("appearance")}
            aria-label={t("Appearance")}
            title={t("Appearance")}
            aria-current={section === "appearance" ? "page" : undefined}
          >
            <Icon name="sparkles" size={19} />
            <span>{t("Appearance")}</span>
          </button>
          <button
            type="button"
            className={`nav-row ${
              section === "settings" || (narrow && section === "appearance") ? "active" : ""
            }`}
            onClick={() => switchSection("settings")}
            aria-label={t("Settings")}
            title={t("Settings")}
            aria-current={
              section === "settings" || (narrow && section === "appearance")
                ? "page"
                : undefined
            }
          >
            <Icon name="settings" size={19} />
            <span>{t("Settings")}</span>
          </button>
          <button
            type="button"
            className="nav-row canvas-account-row"
            onClick={() => setAccountOpen(true)}
            aria-label={t("Canvas account")}
            title={t("Canvas account")}
          >
            <Icon name="user" size={19} />
            <span>{t("Account")}</span>
          </button>
        </div>

        <div className="sidebar-spacer" />

        <div className="sidebar-footer">
          <div className="update-copy">
            <span>
              {preview
                ? t("Preview data · nothing is sent")
                : dashboard?.offline
                  ? t("Offline · saved {when}", { when: stampLabel(dashboard.fetchedAt) })
                  : dashboard?.partial
                    ? t("Some courses couldn't be read")
                    : dashboard
                      ? t("Updated {when}", { when: stampLabel(dashboard.fetchedAt) })
                      : t("Connecting to Canvas…")}
            </span>
            {error && <small title={error}>{error}</small>}
          </div>
          <button
            type="button"
            className="icon-button sidebar-collapse-button"
            title={profile.sidebarCollapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            aria-label={profile.sidebarCollapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            onClick={() =>
              changeProfile({
                ...profile,
                sidebarCollapsed: !profile.sidebarCollapsed,
              })
            }
          >
            <Icon name={profile.sidebarCollapsed ? "right" : "left"} size={16} />
          </button>
          <button
            type="button"
            className="icon-button"
            title={t("Refresh Canvas")}
            aria-label={t("Refresh Canvas")}
            onClick={() => void load(true)}
            disabled={loading}
          >
            <Icon name="refresh" size={16} />
          </button>
        </div>

        {onSwitchPortal && (
          <button
            type="button"
            className="signout-button portal-switch-button"
            onClick={onSwitchPortal}
          >
            <Icon name="book" size={15} />
            <span>{t("Switch to Daymap")}</span>
          </button>
        )}

        <button
          type="button"
          className="signout-button"
          onClick={preview ? onPreviewToggle : onSignOut}
        >
          <Icon name={preview ? "sparkles" : "logout"} size={15} />
          <span>
            {preview
              ? t("Leave preview")
              : guest
                ? t("Sign out of guest")
                : t("Sign out of Canvas")}
          </span>
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar" data-section={section}>
          <h1>{t(TITLES[section])}</h1>
          <div className="topbar-actions">
            {preview && <span className="sample-pill">{t("SAMPLE DATA")}</span>}
            {loading && <span className="spinner" title={t("Loading Canvas")} />}
            {!preview && !guest && (
              <button
                type="button"
                className="profile-switch-button"
                onClick={() => setSwitcherOpen(true)}
                title={t("Switch profile")}
                aria-label={t("Switch profile")}
              >
                <span
                  className="avatar profile-switch-avatar"
                  style={profile.avatarColour ? { background: profile.avatarColour } : undefined}
                >
                  {avatarPhoto ? (
                    <img className="avatar-photo" src={avatarPhoto} alt="" />
                  ) : (
                    initials(displayName)
                  )}
                </span>
                <span>{t("Switch profile")}</span>
                <Icon name="swap" size={14} />
              </button>
            )}
          </div>
        </header>

        <main
          className={`page-scroll ${
            section === "messages" || section === "notices" ? "flush" : ""
          }`}
        >
          {error && (
            <div className="error-banner" role="alert">
              <Icon name="warning" size={16} />
              <span>{error}</span>
              {tokenRejected && onUpdateCanvasToken && (
                <button
                  type="button"
                  className="link-button"
                  onClick={() => onUpdateCanvasToken(instance)}
                >
                  {t("Update token")}
                </button>
              )}
              <button type="button" className="link-button" onClick={() => void load()}>
                {t("Retry")}
              </button>
            </div>
          )}

          {dashboard?.offline && !error && (
            <div className="canvas-offline-note" role="status">
              <Icon name="info" size={14} />
              <span>
                {t("Offline — showing saved Canvas data from {when}.", {
                  when: stampLabel(dashboard.fetchedAt),
                })}
              </span>
            </div>
          )}

          {section === "appearance" ? (
            <Settings
              mode="appearance"
              portal="canvas"
              onMode={(next) => switchSection(next)}
              user={settingsUser}
              demo={preview}
              refreshMinutes={0}
              onRefreshMinutesChange={() => {}}
              onOpenDaymap={() => {}}
              onSignOut={onSignOut}
              onSwitchPortal={onSwitchPortal}
              canvasAccount={{
                instance,
                userId: account.userId,
                name: accountName,
              }}
              guest={guest}
              accounts={accounts}
              onSwitchAccount={onSwitchAccount}
              onRemoveAccount={onRemoveAccount}
              onAddAccount={onAddAccount}
              onSignInAccount={onSignInAccount}
              onToggleBiometric={onToggleBiometric}
              onSharedConfigApplied={reloadAppearance}
              updater={updater}
              tasks={settingsTasks}
              overdueSettings={overdueSettings}
              onOverdueSettingsChange={onOverdueSettingsChange}
              overdueSettingsError={overdueSettingsError}
              localProfile={profile}
              onLocalProfileChange={changeProfile}
              messages={settingsMessages}
              diary={[]}
              appearanceSharing={{
                separate: separateAppearance,
                canShare,
                preview,
                onChange: toggleSeparateAppearance,
              }}
            />
          ) : section === "settings" ? (
            <Settings
              mode="settings"
              portal="canvas"
              onMode={(next) => switchSection(next)}
              user={settingsUser}
              demo={preview}
              refreshMinutes={0}
              onRefreshMinutesChange={() => {}}
              onOpenDaymap={() => {}}
              onSignOut={onSignOut}
              onSwitchPortal={onSwitchPortal}
              canvasAccount={{
                instance,
                userId: account.userId,
                name: accountName,
              }}
              guest={guest}
              accounts={accounts}
              onSwitchAccount={onSwitchAccount}
              onRemoveAccount={onRemoveAccount}
              onAddAccount={onAddAccount}
              onSignInAccount={onSignInAccount}
              onToggleBiometric={onToggleBiometric}
              onSharedConfigApplied={reloadAppearance}
              updater={updater}
              tasks={settingsTasks}
              overdueSettings={overdueSettings}
              onOverdueSettingsChange={onOverdueSettingsChange}
              overdueSettingsError={overdueSettingsError}
              localProfile={profile}
              onLocalProfileChange={changeProfile}
              messages={settingsMessages}
              diary={[]}
            />
          ) : !dashboard ? (
            error ? (
              <div className="empty-state canvas-error" role="alert">
                <Icon name="warning" size={38} />
                <strong>{t("Couldn't load Canvas")}</strong>
                <span>{error}</span>
                <div className="canvas-error-actions">
                  {tokenRejected && onUpdateCanvasToken && (
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => onUpdateCanvasToken(instance)}
                    >
                      <Icon name="refresh" size={15} />
                      <span>{t("Update token")}</span>
                    </button>
                  )}
                  <button type="button" className="secondary-button" onClick={() => void load()}>
                    <Icon name="refresh" size={15} />
                    <span>{t("Try again")}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="loading-panel">
                <span className="spinner large" />
                <strong>{t("Loading your Canvas…")}</strong>
                <span>{t("Courses, tasks, messages and notices are on their way.")}</span>
              </div>
            )
          ) : section === "overview" ? (
            <Overview
              dashboard={dashboard}
              profile={profile}
              hasEvents={hasEvents}
              headerActions={headerActions}
              onSection={switchSection}
              onOpenTasks={openTasks}
              onOpenTask={openTask}
              onOpenConversation={openConversation}
            />
          ) : section === "tasks" ? (
            <Tasks
              dashboard={dashboard}
              profile={profile}
              onProfileChange={changeProfile}
              focus={taskFocus}
              focusFilter={taskFilterPreset}
              narrow={narrow}
              preview={preview}
              onReload={() => load(true)}
            />
          ) : section === "messages" ? (
            <Messages
              dashboard={dashboard}
              profile={profile}
              onProfileChange={changeProfile}
              focus={conversationFocus}
              narrow={narrow}
              preview={preview}
              onReload={() => load(true)}
              onUpdateConversation={updateConversation}
            />
          ) : section === "notices" ? (
            <Notices dashboard={dashboard} profile={profile} narrow={narrow} preview={preview} />
          ) : section === "timetable" ? (
            <Timetable
              dashboard={dashboard}
              profile={profile}
              onProfileChange={changeProfile}
              narrow={narrow}
              preview={preview}
              onOpenTask={openTask}
            />
          ) : section === "courses" ? (
            <Courses
              dashboard={dashboard}
              profile={profile}
              narrow={narrow}
              preview={preview}
              onOpenTask={openTask}
            />
          ) : (
            <Files profile={profile} narrow={narrow} preview={preview} />
          )}
        </main>
      </div>
      {accountOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAccountOpen(false);
          }}
        >
          <div
            className="modal-card confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-label={t("Canvas account")}
          >
            <div className="modal-head">
              <div>
                <h2>{displayName}</h2>
                <p>{preview ? t("Sample data") : `Canvas · ${instance}`}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setAccountOpen(false)}
                aria-label={t("Close")}
                title={t("Close")}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="modal-body canvas-account-actions">
              {!preview && !guest && onUpdateCanvasToken && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setAccountOpen(false);
                    onUpdateCanvasToken(instance);
                  }}
                >
                  <Icon name="refresh" size={15} />
                  <span>{t("Update Canvas token")}</span>
                </button>
              )}
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setAccountOpen(false);
                  void load(true);
                }}
              >
                <Icon name="refresh" size={15} />
                <span>{t("Refresh Canvas")}</span>
              </button>
              {onSwitchPortal && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setAccountOpen(false);
                    onSwitchPortal();
                  }}
                >
                  <Icon name="book" size={15} />
                  <span>{t("Switch to Daymap")}</span>
                </button>
              )}
              <button
                type="button"
                className="danger-button"
                onClick={() => {
                  setAccountOpen(false);
                  if (preview) onPreviewToggle();
                  else onSignOut();
                }}
              >
                <Icon name={preview ? "sparkles" : "logout"} size={15} />
                <span>
                  {preview
                    ? t("Leave preview")
                    : guest
                      ? t("Sign out of guest")
                      : t("Sign out of Canvas")}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
      {switcherOpen && (
        <ProfileSwitcher
          portal="canvas"
          accounts={accounts}
          onClose={() => setSwitcherOpen(false)}
          onSwitchAccount={onSwitchAccount}
          onSwitchPortal={onSwitchPortal}
          onAddAccount={onAddAccount}
          onSignInAccount={onSignInAccount}
        />
      )}
    </div>
  );
}


function Overview({
  dashboard,
  profile,
  hasEvents,
  headerActions,
  onSection,
  onOpenTasks,
  onOpenTask,
  onOpenConversation,
}: {
  dashboard: CanvasDashboard;
  profile: LocalProfile;
  hasEvents: boolean;
  headerActions?: ReactNode;
  onSection: (section: CanvasSection) => void;
  onOpenTasks: (filter: TaskFilter) => void;
  onOpenTask: (id: string) => void;
  onOpenConversation: (id: string) => void;
}) {
  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? t("Good morning")
      : now.getHours() < 18
        ? t("Good afternoon")
        : t("Good evening");
  const firstName = (profile.displayName.trim() || dashboard.account.name || t("there")).split(/\s+/)[0];
  const stats = profile.overviewStats;
  // Overdue work has its own card and its own red count, so it is not listed
  // again under Up next.
  const upcoming = dashboard.tasks
    .filter((task) => !task.submitted && !task.graded && !isOverdue(task))
    .slice(0, 5);
  const overdue = dashboard.tasks.filter(isOverdue);
  const soon = dashboard.tasks.filter((task) => dueWithin(task, 7));
  const unread = dashboard.conversations.filter((item) => item.unread);
  const today = dashboard.events.filter((event) => sameDay(parseWhen(event.startAt), now));

  return (
    <div className="overview">
      <div className="page-heading">
        <div>
          <h2>
            {greeting}, {firstName}
          </h2>
          <p>
            {formatDateTime(now, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>
        {headerActions}
      </div>

      {stats.length > 0 && (
        <div
          className="stat-grid"
          data-count={stats.length}
          style={{ "--stat-cols": stats.length } as CSSProperties}
        >
          {stats.includes("dueSoon") && (
            <StatCard
              title={t("Due soon")}
              value={soon.length}
              detail={t("next 7 days")}
              icon="clock"
              tint="#2e66de"
              onClick={() => onOpenTasks("upcoming")}
            />
          )}
          {stats.includes("overdue") && (
            <StatCard
              title={t("Overdue")}
              value={overdue.length}
              detail={t("need attention")}
              icon="warning"
              tint="#d94047"
              onClick={() => onOpenTasks("overdue")}
            />
          )}
          {stats.includes("unread") && (
            <StatCard
              title={t("Unread")}
              value={unread.length}
              detail={t("messages")}
              icon="messages"
              tint="#eb8c21"
              onClick={() => onSection("messages")}
            />
          )}
          {stats.includes("notices") && (
            <StatCard
              title={t("Notices")}
              value={dashboard.announcements.length}
              detail={t("announcements")}
              icon="notices"
              tint="#7b55d9"
              onClick={() => onSection("notices")}
            />
          )}
        </div>
      )}

      <div className="overview-columns">
        <section className="card">
          <div className="card-heading">
            <h3>{t("Up next")}</h3>
            <button type="button" className="card-action" onClick={() => onSection("tasks")}>
              {t("View all")}
              <Icon name="right" size={12} />
            </button>
          </div>
          {upcoming.length === 0 ? (
            <p className="empty-copy">{t("Nothing due. Enjoy the break.")}</p>
          ) : (
            <div className="compact-list">
              {upcoming.slice(0, 4).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  className="task-compact"
                  onClick={() => onOpenTask(task.id)}
                  title={task.title}
                >
                  <span
                    className="task-dot"
                    style={{ background: classTintFor(profile, task.courseName) }}
                  />
                  <div className="task-compact-copy">
                    <strong>{task.title}</strong>
                    <small>{courseName(profile, task.courseName)}</small>
                  </div>
                  <span className={`task-time ${isOverdue(task) ? "danger" : ""}`}>
                    {dueShort(task.dueAt)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-heading">
            <h3>{t("Today")}</h3>
            {hasEvents && (
              <button
                type="button"
                className="card-action"
                onClick={() => onSection("timetable")}
              >
                {t("Timetable")}
                <Icon name="right" size={12} />
              </button>
            )}
          </div>
          {today.length === 0 ? (
            <p className="empty-copy">
              {hasEvents
                ? t("Nothing on your Canvas calendar today.")
                : t("Canvas has no scheduled events for this account.")}
            </p>
          ) : (
            <div className="lesson-compact-list">
              {today.slice(0, 5).map((event) => (
                <div key={event.id} className="lesson-compact">
                  <div className="lesson-compact-top">
                    <span
                      className="lesson-stripe"
                      style={{ background: classTintFor(profile, event.courseName ?? event.title) }}
                    />
                    <strong>{event.title}</strong>
                  </div>
                  <span className="lesson-time-line">
                    {parseWhen(event.startAt)
                      ? formatClock(parseWhen(event.startAt) as Date)
                      : t("All day")}
                    {event.endAt
                      ? ` – ${formatClock(parseWhen(event.endAt) as Date)}`
                      : ""}
                    {event.location ? ` · ${event.location}` : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-heading">
          <h3>{t("Latest messages")}</h3>
          <button type="button" className="card-action" onClick={() => onSection("messages")}>
            {t("Inbox")}
            <Icon name="right" size={12} />
          </button>
        </div>
        {dashboard.conversations.length === 0 ? (
          <p className="empty-copy">{t("No Canvas conversations yet.")}</p>
        ) : (
                      <div className="message-list">
              {dashboard.conversations.slice(0, 3).map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  className="message-row"
                  onClick={() => onOpenConversation(conversation.id)}
                  title={conversation.subject}
                >
                  <span className={`unread-dot ${conversation.unread ? "" : "read"}`} />
                  <div className="message-copy">
                    <div className="message-meta">
                      <strong>
                        {conversation.people.map((person) => personName(profile, person)).join(", ") ||
                          "Canvas"}
                      </strong>
                      <span>{relative(conversation.updatedAt)}</span>
                    </div>
                    <strong title={conversation.subject}>{conversation.subject}</strong>
                    <p>{conversation.preview || t("No preview available.")}</p>
                  </div>
                </button>
              ))}
            </div>
        )}
      </section>

      <section className="card">
        <div className="card-heading">
          <h3>{t("Courses")}</h3>
          <button type="button" className="card-action" onClick={() => onSection("courses")}>
            {t("Open")}
            <Icon name="right" size={12} />
          </button>
        </div>
        {dashboard.courses.length === 0 ? (
          <p className="empty-copy">{t("No active courses on this Canvas account.")}</p>
        ) : (
          <div className="canvas-course-strip">
            {dashboard.courses.map((course) => (
              <button
                key={course.id}
                type="button"
                className="canvas-course-chip"
                onClick={() => onSection("courses")}
                title={courseName(profile, course.name, course.code)}
              >
                <span
                  className="course-dot"
                  style={{ background: classTintFor(profile, course.name, course.code) }}
                />
                <span className="canvas-course-chip-name">
                  {courseName(profile, course.name, course.code)}
                  {course.score ? ` · ${course.score}` : ""}
                </span>
                <Icon name="right" size={12} />
              </button>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

function StatCard({
  title,
  value,
  detail,
  icon,
  tint,
  onClick,
}: {
  title: string;
  value: number;
  detail: string;
  icon: IconName;
  tint: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="stat-card" onClick={onClick} title={title}>
      <span className="stat-icon" style={{ color: tint, background: `${tint}1c` }}>
        <Icon name={icon} size={20} />
      </span>
      <strong>{formatNumber(value)}</strong>
      <span className="stat-title">{title}</span>
      <small>{detail}</small>
    </button>
  );
}

function TaskStatus({ task }: { task: CanvasTask }) {
  if (task.graded) return <small className="canvas-status done">{t("Graded")}</small>;
  if (task.missing) return <small className="danger-text">{t("Missing")}</small>;
  if (isOverdue(task)) return <small className="danger-text">{t("Overdue")}</small>;
  if (task.submitted)
    return (
      <span className="completed-mark">
        <Icon name="check" size={12} />
      </span>
    );
  return null;
}

type TaskFilter = "upcoming" | "overdue" | "completed" | "all";

const FILTERS: Array<{ id: TaskFilter; label: string }> = [
  { id: "upcoming", label: "Upcoming" },
  { id: "overdue", label: "Overdue" },
  { id: "completed", label: "Completed" },
  { id: "all", label: "All" },
];

const SORTS: Array<{ id: TaskSort; label: string }> = [
  { id: "due", label: "Due date" },
  { id: "class", label: "Class" },
  { id: "name", label: "Name" },
];

const GROUPS: Array<{ id: TaskGrouping; label: string }> = [
  { id: "date", label: "Date" },
  { id: "class", label: "Class" },
];

function Tasks({
  dashboard,
  profile,
  onProfileChange,
  focus,
  focusFilter,
  narrow,
  preview,
  onReload,
}: {
  dashboard: CanvasDashboard;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
  focus: string | null;
  focusFilter: TaskFilter | null;
  narrow: boolean;
  preview: boolean;
  onReload: () => void;
}) {
  const [filter, setFilter] = useState<TaskFilter>(
    focusFilter ?? (profile.taskSaveView ? profile.taskFilter : "upcoming"),
  );
  const [selected, setSelected] = useState<string | null>(focus);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [entry, setEntry] = useState("");
  const [link, setLink] = useState("");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState<TaskSort>(
    profile.taskSaveView ? profile.taskSort : "due",
  );
  const [grouping, setGrouping] = useState<TaskGrouping>(
    profile.taskSaveView ? profile.taskGrouping : "date",
  );
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [detailFileError, setDetailFileError] = useState<string | null>(null);
  const [detailFileSaved, setDetailFileSaved] = useState<string | null>(null);

  useEffect(() => {
    if (focus) {
      setFilter("all");
      setSelected(focus);
    }
  }, [focus]);

  useEffect(() => {
    if (!focusFilter) return;
    setFilter(focusFilter);
    setSelected(null);
  }, [focusFilter]);

  const courseFilterValue = courseFilter === "all" ? null : courseFilter;
  const selectedCourse =
    dashboard.courses.find((course) => course.id === courseFilterValue) ?? null;

  // Each course's completion share counts work that is submitted or graded,
  // out of every assignment Canvas returned for that course.
  const courseStats = useMemo(() => {
    const stats = new Map<string, { total: number; done: number; percent: number }>();
    for (const course of dashboard.courses) {
      stats.set(course.id, { total: 0, done: 0, percent: 0 });
    }
    for (const task of dashboard.tasks) {
      const entry = stats.get(task.courseId) ?? { total: 0, done: 0, percent: 0 };
      entry.total += 1;
      if (task.submitted || task.graded) entry.done += 1;
      stats.set(task.courseId, entry);
    }
    for (const entry of stats.values()) {
      entry.percent = entry.total > 0 ? Math.round((entry.done / entry.total) * 100) : 0;
    }
    return stats;
  }, [dashboard.courses, dashboard.tasks]);

  const overallStats = useMemo(() => {
    let total = 0;
    let done = 0;
    for (const task of dashboard.tasks) {
      total += 1;
      if (task.submitted || task.graded) done += 1;
    }
    return { total, done, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [dashboard.tasks]);

  const activeStats = selectedCourse
    ? (courseStats.get(selectedCourse.id) ?? { total: 0, done: 0, percent: 0 })
    : overallStats;

  useEffect(() => {
    setDetailFileError(null);
    setDetailFileSaved(null);
  }, [selected]);

  const tasks = useMemo(() => {
    let list = dashboard.tasks;
    if (courseFilterValue) {
      list = list.filter((task) => task.courseId === courseFilterValue);
    }
    if (filter === "upcoming") {
      list = list.filter((task) => !task.submitted && !task.graded && !isOverdue(task));
    } else if (filter === "overdue") {
      list = list.filter(isOverdue);
    } else if (filter === "completed") {
      list = list.filter((task) => task.submitted || task.graded);
    }
    const term = query.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (task) =>
          task.title.toLowerCase().includes(term) ||
          task.courseName.toLowerCase().includes(term),
      );
    }
    return [...list].sort((left, right) => {
      if (sort === "class") {
        return (
          left.courseName.localeCompare(right.courseName) ||
          (left.dueAt ?? "").localeCompare(right.dueAt ?? "")
        );
      }
      if (sort === "name") return left.title.localeCompare(right.title);
      return (left.dueAt ?? "9999").localeCompare(right.dueAt ?? "9999");
    });
  }, [dashboard.tasks, filter, query, sort, courseFilterValue]);

  const groups = useMemo(() => {
    const buckets = new Map<string, CanvasTask[]>();
    for (const task of tasks) {
      const key =
        grouping === "class"
          ? task.courseName
          : filter === "completed"
            ? "Completed"
            : dueBucket(task);
      const list = buckets.get(key);
      if (list) list.push(task);
      else buckets.set(key, [task]);
    }
    const order =
      grouping === "class"
        ? [...buckets.keys()].sort((a, b) => a.localeCompare(b))
        : ["Overdue", "Today", "Tomorrow", "This week", "Later", "Completed", "Handed in", "No due date"];
    return order
      .filter((key) => buckets.has(key))
      .map((key) => ({ label: key, items: buckets.get(key) as CanvasTask[] }));
  }, [tasks, grouping, filter]);

  // On a phone the list and the task are separate screens, so nothing is
  // opened until the user taps a task. Desktop opens the first one.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    const enteredNarrow = narrow && !wasNarrow.current;
    wasNarrow.current = narrow;
    if (narrow) {
      if (enteredNarrow || (selected !== null && !tasks.some((task) => task.id === selected))) {
        setSelected(null);
      }
      return;
    }
    if (selected !== null && tasks.some((task) => task.id === selected)) return;
    setSelected(tasks[0]?.id ?? null);
  }, [tasks, selected, narrow]);

  const task = dashboard.tasks.find((item) => item.id === selected) ?? null;

  const chooseFile = async () => {
    if (!task) return;
    // The preview must not open a picker over the user's own files for an
    // upload that can never be sent.
    if (preview) {
      setActionError(null);
      setNotice(t("Preview only — no file was sent to Canvas."));
      return;
    }
    const chosen = await openDialog({ multiple: false, directory: false });
    if (typeof chosen !== "string") return;
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      await invoke("canvas_submit_file", {
        courseId: task.courseId,
        assignmentId: task.id,
        path: chosen,
      });
      setNotice(t("Uploaded. Canvas has your file."));
      onReload();
    } catch (cause) {
      setActionError(errorText(cause));
    } finally {
      setBusy(false);
    }
  };

  const submitEntry = async (kind: "text" | "url") => {
    if (!task) return;
    const value = kind === "text" ? entry : link;
    if (value.trim().length === 0) return;
    if (preview) {
      setActionError(null);
      setNotice(
        kind === "text"
          ? t("Preview only — the answer was not submitted.")
          : t("Preview only — the link was not submitted."),
      );
      return;
    }
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      await invoke("canvas_submit_entry", {
        courseId: task.courseId,
        assignmentId: task.id,
        kind,
        value,
      });
      setEntry("");
      setLink("");
      setNotice(kind === "text" ? t("Answer submitted.") : t("Link submitted."));
      onReload();
    } catch (cause) {
      setActionError(errorText(cause));
    } finally {
      setBusy(false);
    }
  };

  const downloadTaskFile = async (file: CanvasFile) => {
    if (preview) {
      setDetailFileError(null);
      setDetailFileSaved(t("Preview only — no file was downloaded."));
      return;
    }
    if (!file.url) {
      setDetailFileError(t("Canvas did not give a download link for that file."));
      return;
    }
    const destination = await saveDialog({ defaultPath: file.name });
    if (!destination) return;
    setDetailFileError(null);
    try {
      setDetailFileSaved(
        await invoke<string>("canvas_download_file", {
          url: file.url,
          destination,
          fileId: file.id,
        }),
      );
    } catch (cause) {
      setDetailFileError(errorText(cause));
    }
  };

  return (
    <div className={`tasks-layout ${task ? "show-detail" : ""}`}>
      <section className="task-list-panel">
        <div className="task-controls">
          {narrow && (
            <div className="phone-title-row">
              <h2 className="phone-page-title">{t("Tasks")}</h2>
              <button
                type="button"
                className="phone-search-toggle"
                onClick={() => {
                  if (searchOpen) {
                    setSearchOpen(false);
                    setQuery("");
                  } else {
                    setSearchOpen(true);
                  }
                }}
                aria-label={searchOpen ? t("Close search") : t("Search tasks")}
                aria-expanded={searchOpen}
              >
                <Icon name={searchOpen ? "close" : "search"} size={16} />
              </button>
            </div>
          )}
          <div className="canvas-course-filter">
            <label className="canvas-course-field">
              <span>{t("Course")}</span>
              <select
                className="task-select canvas-course-select"
                value={courseFilter}
                onChange={(event) => {
                  setCourseFilter(event.target.value);
                  setSelected(null);
                }}
                aria-label={t("Filter tasks by course")}
              >
                <option value="all">
                  {t("All courses · {percent}%", {
                    percent: formatNumber(overallStats.percent),
                  })}
                </option>
                {dashboard.courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code ? `${course.code} — ` : ""}
                    {courseName(profile, course.name, course.code)} ·{" "}
                    {formatNumber(courseStats.get(course.id)?.percent ?? 0)}%
                  </option>
                ))}
              </select>
            </label>
            <div className="canvas-course-progress">
              <span className="canvas-progress-track" aria-hidden="true">
                <span
                  className="canvas-progress-fill"
                  style={{ width: `${activeStats.percent}%` }}
                />
              </span>
              <small>
                {t("{done} of {total} handed in · {percent}%", {
                  done: formatNumber(activeStats.done),
                  total: formatNumber(activeStats.total),
                  percent: formatNumber(activeStats.percent),
                })}
              </small>
            </div>
          </div>
          <div
            className="segmented"
            role="tablist"
            aria-label={t("Task filter")}
            style={{ "--segments": FILTERS.length } as CSSProperties}
          >
            <span
              className="segment-thumb"
              aria-hidden="true"
              style={
                {
                  "--segment-index": Math.max(
                    0,
                    FILTERS.findIndex((item) => item.id === filter),
                  ),
                } as CSSProperties
              }
            />
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                className={`segment ${filter === item.id ? "active" : ""}`}
                onClick={() => {
                  setFilter(item.id);
                  setSelected(null);
                  if (profile.taskSaveView) {
                    onProfileChange({ ...profile, taskFilter: item.id });
                  }
                }}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
          {(!narrow || searchOpen) && (
            <div className="search-field">
              <Icon name="search" size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("Search tasks or courses")}
                aria-label={t("Search tasks")}
                autoFocus={narrow && searchOpen}
              />
              {query && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setQuery("")}
                  aria-label={t("Clear search")}
                >
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>
          )}
          <div className="task-view-row">
            <label className="task-view-field">
              <span>{t("Sort")}</span>
              <select
                className="task-select"
                value={sort}
                onChange={(event) => {
                  const next = event.target.value as TaskSort;
                  setSort(next);
                  if (profile.taskSaveView) {
                    onProfileChange({ ...profile, taskSort: next });
                  }
                }}
                aria-label={t("Sort tasks")}
              >
                {SORTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </label>
            <label className="task-view-field">
              <span>{t("Group by")}</span>
              <select
                className="task-select"
                value={grouping}
                onChange={(event) => {
                  const next = event.target.value as TaskGrouping;
                  setGrouping(next);
                  if (profile.taskSaveView) {
                    onProfileChange({ ...profile, taskGrouping: next });
                  }
                }}
                aria-label={t("Group tasks")}
              >
                {GROUPS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="task-list-scroll" key={`${filter}-${courseFilter}`}>
          {tasks.length === 0 ? (
            <div className="empty-state small">
              <Icon name="tasks" size={30} />
              <strong>{query ? t("No matching tasks") : t("No tasks here")}</strong>
              <span>
                {query
                  ? t("Try a different title or course name.")
                  : t("Canvas has nothing in this list right now.")}
              </span>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.label} className="task-group">
                <h4>{t(group.label)}</h4>
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`task-list-row ${item.id === selected ? "selected" : ""}`}
                    onClick={() => {
                      setSelected(item.id);
                      setActionError(null);
                      setNotice(null);
                    }}
                  >
                    <span
                      className="task-list-stripe"
                      style={{ background: classTintFor(profile, item.courseName) }}
                    />
                    <span className="task-list-copy">
                      <strong>{item.title}</strong>
                      <small>
                        {courseName(profile, item.courseName)}
                        {item.points != null
                          ? ` · ${t("{count} points", { count: item.points })}`
                          : ""}
                      </small>
                    </span>
                    <span className="task-list-due">
                      <span className={isOverdue(item) ? "danger-text" : ""}>
                        {dueInList(item)}
                      </span>
                      <TaskStatus task={item} />
                    </span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="task-detail-panel">
        {task && narrow && (
          <button type="button" className="mobile-back" onClick={() => setSelected(null)}>
            <Icon name="left" size={15} />
            <span>{t("All tasks")}</span>
          </button>
        )}
        {!task ? (
          <div className="empty-state">
            <Icon name="book" size={38} />
            <strong>{t("Select a task")}</strong>
            <span>{t("Its brief, due date, mark and hand-in box open here.")}</span>
          </div>
        ) : (
          <div className="task-detail">
            <div className="detail-badges">
              <span
                className="pill outline"
                style={{ color: classTintFor(profile, task.courseName) }}
              >
                {courseName(profile, task.courseName).toUpperCase()}
              </span>
              {task.points != null && (
                <span className="pill outline muted">
                  {t("{count} POINTS", { count: task.points })}
                </span>
              )}
            </div>

            <h2>{task.title}</h2>

            <div
              className="status-box"
              style={{
                borderColor: `${taskStatusTint(task)}55`,
                background: `${taskStatusTint(task)}14`,
              }}
            >
              <Icon
                name={task.missing || isOverdue(task) ? "warning" : task.graded || task.submitted ? "tasks" : "clock"}
                size={16}
              />
              <span style={{ color: taskStatusTint(task) }}>{taskStatusLabel(task)}</span>
              {scoreLabel(task) && <small>{scoreLabel(task)}</small>}
              {task.late && !task.graded && <small>{t("Submitted late")}</small>}
            </div>

            <div className="detail-grid">
              <CanvasDetailRow
                label={t("Due")}
                value={
                  isOverdue(task) && parseWhen(task.dueAt)
                    ? t("Was due {date}", {
                        date: formatDayShort(parseWhen(task.dueAt) as Date),
                      })
                    : dueLabel(task.dueAt)
                }
                danger={isOverdue(task)}
              />
              <CanvasDetailRow label={t("Course")} value={courseName(profile, task.courseName)} />
              <CanvasDetailRow
                label={t("Points")}
                value={
                  task.points == null
                    ? t("Not marked")
                    : t("{count} points", { count: task.points })
                }
              />
              <CanvasDetailRow label={t("Hand in")} value={submissionLabel(task)} />
            </div>

            {actionError && (
              <div className="notice-line error" role="alert">
                <Icon name="warning" size={13} />
                <span>{actionError}</span>
              </div>
            )}
            {notice && (
              <div className="notice-line success">
                <Icon name="tasks" size={13} />
                <span>{notice}</span>
              </div>
            )}

            {task.description && (
              <section className="detail-card assignment-body">
                <h4>{t("DESCRIPTION")}</h4>
                <p>{stripHtml(task.description, 200_000)}</p>
              </section>
            )}

            {detailFileError && (
              <div className="notice-line error" role="alert">
                <Icon name="warning" size={13} />
                <span>{detailFileError}</span>
              </div>
            )}
            {detailFileSaved && (
              <div className="notice-line success">
                <Icon name="tasks" size={13} />
                <span>{detailFileSaved}</span>
              </div>
            )}

            <section className="detail-card assignment-files-card">
              <header className="file-card-head">
                <h4>{t("YOUR WORK")}</h4>
                <span className="canvas-course-files-count">
                  {formatNumber((task.work ?? []).length)}
                </span>
              </header>
              {(task.work ?? []).length === 0 ? (
                <p className="assignment-empty">
                  {task.submitted
                    ? t("No files were uploaded for this assignment.")
                    : t("You haven't uploaded a file for this assignment yet.")}
                </p>
              ) : (
                <div className="file-list">
                  {(task.work ?? []).map((file) => (
                    <div className="file-row" key={file.id}>
                      <FileTypeBadge name={file.name} profile={profile} />
                      <span className="file-copy">
                        <span className="file-name">{file.name}</span>
                        <small className="file-meta">
                          {fileKindLabel(file)}
                          {file.size ? ` · ${fileSizeLabel(file.size)}` : ""}
                        </small>
                      </span>
                      <button
                        type="button"
                        className="secondary-button compact"
                        onClick={() => void downloadTaskFile(file)}
                      >
                        {t("Download")}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="detail-card assignment-files-card">
              <header className="file-card-head">
                <h4>{t("ASSIGNMENT FILES")}</h4>
                <span className="canvas-course-files-count">
                  {formatNumber((task.files ?? []).length)}
                </span>
              </header>
              {(task.files ?? []).length === 0 ? (
                <p className="assignment-empty">
                  {t("No files were attached to this assignment.")}
                </p>
              ) : (
                <div className="file-list">
                  {(task.files ?? []).map((file) => (
                    <div className="file-row" key={file.id}>
                      <FileTypeBadge name={file.name} profile={profile} />
                      <span className="file-copy">
                        <span className="file-name">{file.name}</span>
                        <small className="file-meta">
                          {fileKindLabel(file)}
                          {file.size ? ` · ${fileSizeLabel(file.size)}` : ""}
                        </small>
                      </span>
                      <button
                        type="button"
                        className="secondary-button compact"
                        onClick={() => void downloadTaskFile(file)}
                      >
                        {t("Download")}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {!task.graded && task.submissionTypes.includes("online_text_entry") && (
              <section className="detail-card canvas-entry">
                <label htmlFor="canvas-entry-text">{t("Hand in as text")}</label>
                <textarea
                  id="canvas-entry-text"
                  className="reply-textarea"
                  rows={5}
                  value={entry}
                  onChange={(event) => setEntry(event.target.value)}
                  placeholder={t("Type your answer here…")}
                />
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => void submitEntry("text")}
                  disabled={busy || entry.trim().length === 0}
                >
                  {t("Submit answer")}
                </button>
              </section>
            )}

            {!task.graded && task.submissionTypes.includes("online_url") && (
              <section className="detail-card canvas-entry">
                <label htmlFor="canvas-entry-url">{t("Hand in as a link")}</label>
                <input
                  id="canvas-entry-url"
                  className="canvas-input"
                  value={link}
                  onChange={(event) => setLink(event.target.value)}
                  placeholder="https://…"
                />
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => void submitEntry("url")}
                  disabled={busy || link.trim().length === 0}
                >
                  {t("Submit link")}
                </button>
              </section>
            )}

            <div className="detail-actions">
              {!task.graded && task.submissionTypes.includes("online_upload") && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => void chooseFile()}
                  disabled={busy}
                >
                  <Icon name="paperclip" size={15} />
                  <span>
                    {busy
                      ? t("Uploading…")
                      : task.submitted
                        ? t("Upload again")
                        : t("Upload work")}
                  </span>
                </button>
              )}
              {task.htmlUrl && !preview && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => void openExternal(task.htmlUrl ?? "")}
                >
                  <Icon name="external" size={15} />
                  <span>{t("Open in Canvas")}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Messages({
  dashboard,
  profile,
  onProfileChange,
  focus,
  narrow,
  preview,
  onReload,
  onUpdateConversation,
}: {
  dashboard: CanvasDashboard;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
  focus: string | null;
  narrow: boolean;
  preview: boolean;
  onReload: () => void;
  onUpdateConversation: (id: string, patch: Partial<CanvasConversation>) => void;
}) {
  const [selected, setSelected] = useState<string | null>(focus);
  const [thread, setThread] = useState<CanvasThread | null>(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [colourOpen, setColourOpen] = useState(false);

  const conversation = dashboard.conversations.find((item) => item.id === selected) ?? null;
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return dashboard.conversations;
    return dashboard.conversations.filter(
      (item) =>
        item.subject.toLowerCase().includes(term) ||
        item.preview.toLowerCase().includes(term) ||
        item.people.join(" ").toLowerCase().includes(term),
    );
  }, [dashboard.conversations, query]);

  // On a phone the list and the conversation are separate screens, so
  // nothing is opened until the user taps one. Desktop opens the first.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    const enteredNarrow = narrow && !wasNarrow.current;
    wasNarrow.current = narrow;
    if (narrow) {
      if (enteredNarrow || (selected !== null && !dashboard.conversations.some((item) => item.id === selected))) {
        setSelected(null);
      }
      return;
    }
    if (selected !== null && dashboard.conversations.some((item) => item.id === selected)) {
      return;
    }
    setSelected(dashboard.conversations[0]?.id ?? null);
  }, [dashboard.conversations, selected, narrow]);

  const openThread = useCallback(
    async (id: string) => {
      setLoadingThread(true);
      setThreadError(null);
      if (preview) {
        setThread(createCanvasPreviewThread(id));
        onUpdateConversation(id, { unread: false });
        setLoadingThread(false);
        return;
      }
      try {
        setThread(await invoke<CanvasThread>("canvas_thread", { id }));
        onUpdateConversation(id, { unread: false });
      } catch (cause) {
        setThreadError(errorText(cause));
        setThread(null);
      } finally {
        setLoadingThread(false);
      }
    },
    [preview, onUpdateConversation],
  );

  useEffect(() => {
    if (!selected) {
      setThread(null);
      return;
    }
    setReply("");
    setColourOpen(false);
    void openThread(selected);
  }, [selected, openThread]);

  useEffect(() => {
    if (focus) setSelected(focus);
  }, [focus]);

  const send = async () => {
    if (!conversation || reply.trim().length === 0) return;
    if (preview) {
      setThread((current) =>
        current
          ? {
              ...current,
              messages: [
                ...current.messages,
                {
                  id: `preview-reply-${Date.now()}`,
                  author: profile.displayName.trim() || dashboard.account.name || t("You"),
                  createdAt: new Date().toISOString(),
                  body: `<p>${reply}</p>`,
                  attachments: [],
                },
              ],
            }
          : current,
      );
      onUpdateConversation(conversation.id, {
        preview: reply.trim(),
        updatedAt: new Date().toISOString(),
        messageCount: conversation.messageCount + 1,
        unread: false,
      });
      setReply("");
      return;
    }
    setSending(true);
    setThreadError(null);
    try {
      await invoke("canvas_reply", { id: conversation.id, body: reply });
      setReply("");
      await openThread(conversation.id);
      onReload();
    } catch (cause) {
      setThreadError(errorText(cause));
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className={`messages-layout message-preview-${profile.messagePreview} ${
        conversation ? "show-detail" : ""
      }`}
    >
      <section className="message-list-panel">
        <div className="message-controls">
          <div className="message-search-row">
            <div className="search-field">
              <Icon name="search" size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("Search messages")}
                aria-label={t("Search messages")}
              />
              {query && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setQuery("")}
                  aria-label={t("Clear search")}
                >
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>
          </div>
          <div className="folder-strip" role="tablist" aria-label={t("Message folders")}>
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="folder-chip active"
            >
              <Icon name="inbox" size={13} />
              <span>{t("Inbox")}</span>
            </button>
          </div>
        </div>
        <div className="message-list-scroll">
          {filtered.length === 0 ? (
            <div className="empty-state small message-empty">
              <Icon name="messages" size={31} />
              <strong>{query ? t("No matching messages") : t("No conversations")}</strong>
              <span>
                {query
                  ? t("Try a different subject, sender or phrase.")
                  : t("Canvas inbox messages appear here.")}
              </span>
            </div>
          ) : (
            filtered.map((item: CanvasConversation) => (
              <button
                key={item.id}
                type="button"
                className={`message-list-row ${item.id === selected ? "selected" : ""} ${
                  item.unread ? "unread" : ""
                }`}
                onClick={() => setSelected(item.id)}
              >
                <span className={`unread-dot ${item.unread ? "" : "read"}`} />
                <span className="message-list-copy">
                  <span className="message-list-meta">
                    <strong
                      style={
                        senderColour(profile, item.people[0])
                          ? { color: senderColour(profile, item.people[0]) }
                          : undefined
                      }
                    >
                      {item.people.map((person) => personName(profile, person)).join(", ") ||
                        "Canvas"}
                    </strong>
                    <span>{relative(item.updatedAt)}</span>
                  </span>
                  <span className="message-list-subject" title={item.subject}>
                    {item.subject}
                  </span>
                  <span className="message-list-preview">{item.preview}</span>
                </span>
                <span className="message-row-flags">
                  {item.messageCount > 1 && (
                    <span className="thread-count">{formatNumber(item.messageCount)}</span>
                  )}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="message-detail-panel">
        {conversation && (
          <button type="button" className="mobile-back" onClick={() => setSelected(null)}>
            <Icon name="left" size={15} />
            <span>{t("All messages")}</span>
          </button>
        )}
        {!conversation ? (
          <div className="empty-state">
            <Icon name="mail" size={38} />
            <strong>{t("Select a conversation")}</strong>
            <span>{t("Choose a message to read it here.")}</span>
          </div>
        ) : (
          <div className="message-detail">
            <div className="message-detail-scroll">
              <div className="message-detail-inner">
                {(() => {
                  const mainSender = conversation.people[0] ?? "Canvas";
                  const shown = conversation.people.map((person) => personName(profile, person));
                  const sender = shown.join(", ") || "Canvas";
                  const colour = senderColour(profile, mainSender);
                  return (
                    <>
                      <div className="message-detail-head">
                        <div
                          className="avatar detail-avatar"
                          style={colour ? { background: colour } : undefined}
                        >
                          {initials(shown[0] ?? mainSender)}
                        </div>
                        <div className="message-detail-meta">
                          <strong style={colour ? { color: colour } : undefined}>
                            {sender}
                          </strong>
                          <span>{stampLabel(conversation.updatedAt) || "Canvas"}</span>
                        </div>
                        <div className="message-detail-actions">
                          <button
                            type="button"
                            className="secondary-button compact sender-colour-button"
                            onClick={() => setColourOpen((open) => !open)}
                            aria-expanded={colourOpen}
                            title={t("Set a colour for {name}", { name: mainSender })}
                          >
                            <span
                              className={`colour-dot ${colour ? "" : "empty"}`}
                              style={colour ? { background: colour } : undefined}
                            />
                            <span>{t("Colour")}</span>
                          </button>
                          {conversation.unread && (
                            <span className="pill unread-pill">{t("UNREAD")}</span>
                          )}
                        </div>
                      </div>

                      {colourOpen && (
                        <div className="sender-colour-panel">
                          <span>
                            {t("Colour for")}{" "}
                            <strong>{personName(profile, mainSender)}</strong>
                          </span>
                          <ColourSwatches
                            label={t("Colour for {name}", { name: mainSender })}
                            value={colour}
                            onPick={(next) =>
                              onProfileChange(withSenderColour(profile, mainSender, next))
                            }
                          />
                        </div>
                      )}
                    </>
                  );
                })()}

                {threadError && (
                  <div className="error-banner compact" role="alert">
                    <Icon name="warning" size={14} />
                    <span>{threadError}</span>
                  </div>
                )}

                <h2 className="message-detail-subject" title={conversation.subject}>
                  {conversation.subject}
                </h2>

                <div className="message-detail-divider" />

                {loadingThread ? (
                  <p className="empty-copy">{t("Loading the thread…")}</p>
                ) : !thread || thread.messages.length === 0 ? (
                  <div className="message-body">
                    {conversation.preview || t("No messages in this thread.")}
                  </div>
                ) : (
                  <div className="canvas-thread">
                    {thread.messages.map((message) => (
                      <article key={message.id} className="canvas-message">
                        <div className="canvas-message-head">
                          <strong
                            style={
                              senderColour(profile, message.author)
                                ? { color: senderColour(profile, message.author) }
                                : undefined
                            }
                          >
                            {personName(profile, message.author)}
                          </strong>
                          <span>{stampLabel(message.createdAt)}</span>
                        </div>
                        <div className="message-body">
                          {stripHtml(message.body, 200_000)}
                        </div>
                        {message.attachments.length > 0 && (
                          <div className="canvas-course-strip">
                            {message.attachments.map((attachment, index) =>
                              attachment.url ? (
                                <button
                                  key={`${message.id}-${index}`}
                                  type="button"
                                  className="pill"
                                  onClick={() => void openExternal(attachment.url ?? "")}
                                >
                                  <FileTypeBadge name={attachment.name} profile={profile} />
                                  {attachment.name}
                                </button>
                              ) : (
                                <span key={`${message.id}-${index}`} className="pill">
                                  <FileTypeBadge name={attachment.name} profile={profile} />
                                  {attachment.name}
                                </span>
                              ),
                            )}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="reply-composer">
              <div className="reply-heading">
                <span>
                  <Icon name="reply" size={14} />
                  {t("Reply")}
                </span>
                {sending && <span className="spinner" />}
              </div>
              <textarea
                className="reply-textarea"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder={t("Write a reply…")}
                aria-label={t("Reply text")}
              />
              <div className="reply-actions">
                <span>
                  {preview
                    ? t("Preview — replies stay on this computer")
                    : t("Replying to {names}", {
                        names:
                          conversation.people
                            .map((person) => personName(profile, person))
                            .join(", ") || "Canvas",
                      })}
                </span>
                <button
                  type="button"
                  className="small-primary"
                  onClick={() => void send()}
                  disabled={sending || reply.trim().length === 0}
                >
                  {sending ? t("Sending…") : t("Send Reply")}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Notices({
  dashboard,
  profile,
  narrow,
  preview,
}: {
  dashboard: CanvasDashboard;
  profile: LocalProfile;
  narrow: boolean;
  preview: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const notice = dashboard.announcements.find((item) => item.id === selected) ?? null;

  // On a phone the list and the notice are separate screens, so nothing is
  // opened until the user taps a notice. Desktop opens the first one.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    const enteredNarrow = narrow && !wasNarrow.current;
    wasNarrow.current = narrow;
    if (narrow) {
      if (enteredNarrow || (selected !== null && !dashboard.announcements.some((item) => item.id === selected))) {
        setSelected(null);
      }
      return;
    }
    if (selected !== null && dashboard.announcements.some((item) => item.id === selected)) {
      return;
    }
    setSelected(dashboard.announcements[0]?.id ?? null);
  }, [dashboard.announcements, selected, narrow]);

  return (
    <div className={`notices-layout ${notice ? "show-detail" : ""}`}>
      <section className="notice-list-panel">
        <div className="notice-list-heading">
          <span>{t("Canvas announcements")}</span>
          <span>{formatNumber(dashboard.announcements.length)}</span>
        </div>
        <div className="notice-list-scroll">
          {dashboard.announcements.length === 0 ? (
            <div className="empty-state small message-empty">
              <Icon name="notices" size={31} />
              <strong>{t("No notices yet")}</strong>
              <span>{t("Announcements from your courses appear here.")}</span>
            </div>
          ) : (
            dashboard.announcements.map((item: CanvasAnnouncement) => (
              <button
                key={item.id}
                type="button"
                className={`notice-card ${item.id === selected ? "selected" : ""}`}
                onClick={() => setSelected(item.id)}
              >
                <span className="notice-card-top">
                  <span>{item.courseName ? courseName(profile, item.courseName) : "Canvas"}</span>
                  <span>{relative(item.postedAt)}</span>
                </span>
                <strong title={item.title}>{item.title}</strong>
                <span className="notice-preview" title={stripHtml(item.message, 1_000) || undefined}>
                  {stripHtml(item.message, 160) || t("No preview available.")}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="message-detail-panel">
        {notice && (
          <button type="button" className="mobile-back" onClick={() => setSelected(null)}>
            <Icon name="left" size={15} />
            <span>{t("All notices")}</span>
          </button>
        )}
        {!notice ? (
          <div className="empty-state">
            <Icon name="notices" size={38} />
            <strong>{t("Select a notice")}</strong>
            <span>{t("Course announcements open here in full.")}</span>
          </div>
        ) : (
          <div className="message-detail">
            <div className="message-detail-scroll">
              <div className="message-detail-inner">
                <div className="message-detail-head">
                  <div className="avatar detail-avatar">
                    {initials(notice.author ?? notice.courseName ?? "Canvas")}
                  </div>
                  <div className="message-detail-meta">
                    <strong>{notice.author ?? notice.courseName ?? "Canvas"}</strong>
                    <span>{stampLabel(notice.postedAt)}</span>
                  </div>
                </div>
                {notice.courseName && (
                  <div className="detail-badges">
                    <span
                      className="pill outline"
                      style={{ color: classTintFor(profile, notice.courseName) }}
                    >
                      {courseName(profile, notice.courseName).toUpperCase()}
                    </span>
                  </div>
                )}
                <h2 className="message-detail-subject" title={notice.title}>
                  {notice.title}
                </h2>
                <div className="message-detail-divider" />
                <div className="message-body">{stripHtml(notice.message, 200_000)}</div>
                {notice.htmlUrl && !preview && (
                  <div className="message-detail-footer">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => void openExternal(notice.htmlUrl ?? "")}
                    >
                      <Icon name="external" size={14} />
                      <span>{t("Open in Canvas")}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Timetable({
  dashboard,
  profile,
  onProfileChange,
  narrow,
  preview,
  onOpenTask,
}: {
  dashboard: CanvasDashboard;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
  narrow: boolean;
  preview: boolean;
  onOpenTask: (id: string) => void;
}) {
  const [day, setDay] = useState(() => startOfDay(new Date()));
  const [view, setView] = useState<"day" | "week">(
    profile.timetableSaveView ? profile.timetableView : "day",
  );
  const chooseView = (next: "day" | "week") => {
    setView(next);
    if (profile.timetableSaveView) {
      onProfileChange({ ...profile, timetableView: next });
    }
  };
  const week = useMemo(() => startOfWeek(day), [day]);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(week, index)),
    [week],
  );
  const eventsFor = useCallback(
    (date: Date) =>
      dashboard.events
        .filter((event) =>
          event.allDay
            ? sameDay(parseWhen(event.startAt), date)
            : sameDay(parseWhen(event.startAt), date),
        )
        .sort(
          (left, right) =>
            (parseWhen(left.startAt)?.getTime() ?? 0) -
            (parseWhen(right.startAt)?.getTime() ?? 0),
        ),
    [dashboard.events],
  );

  // Canvas has events rather than lessons, so the day view lists the events on
  // the chosen day in the same rows the Daymap timetable uses.
  const events = useMemo(() => eventsFor(day), [eventsFor, day]);
  const weekDays = useMemo(
    () =>
      days.filter((date) => {
        if (date.getDay() !== 0 && date.getDay() !== 6) return true;
        return eventsFor(date).length > 0;
      }),
    [days, eventsFor],
  );
  const shiftWeek = (weeks: number) => setDay(startOfDay(addDays(day, weeks * 7)));
  const weekRangeLabel = (start: Date) =>
    `${formatDateTime(start, { day: "numeric", month: "short" })} – ${formatDateTime(
      addDays(start, 6),
      { day: "numeric", month: "short" },
    )}`;

  // Work that is already handed in or marked is not owed this week, and the
  // rows carry no submission state, so only outstanding tasks are listed.
  const dueThisWeek = dashboard.tasks
    .filter((task) => {
      if (task.submitted || task.graded) return false;
      const due = parseWhen(task.dueAt);
      return Boolean(due && due >= week && due < addDays(days[6], 1));
    })
    .sort(
      (left, right) =>
        (parseWhen(left.dueAt)?.getTime() ?? 0) -
        (parseWhen(right.dueAt)?.getTime() ?? 0),
    );

  return (
    <div className="timetable canvas-timetable">
      <div className="day-strip">
        {view === "day" ? (
          <div className="day-chips" role="group" aria-label={t("Choose day")}>
            {days.map((date) => {
              const active = sameDay(date, day);
              const today = sameDay(date, new Date());
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  className={`day-chip ${active ? "active" : ""}`}
                  onClick={() => setDay(startOfDay(date))}
                >
                  <span>{today ? t("TODAY") : formatWeekdayShort(date).toUpperCase()}</span>
                  <strong>{formatNumber(date.getDate())}</strong>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="week-chips" role="group" aria-label={t("Choose week")}>
            {[-2, -1, 0, 1, 2].map((offset) => {
              const start = startOfWeek(addDays(day, offset * 7));
              const active = sameDay(start, week);
              const current = sameDay(start, startOfWeek(new Date()));
              return (
                <button
                  key={start.toISOString()}
                  type="button"
                  className={`week-range-chip ${active ? "active" : ""}`}
                  onClick={() => setDay(startOfDay(start))}
                >
                  <span>{current ? t("THIS WEEK") : t("WEEK OF")}</span>
                  <strong>{weekRangeLabel(start)}</strong>
                </button>
              );
            })}
          </div>
        )}
        <div className="timetable-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => shiftWeek(-1)}
            aria-label={t("Previous week")}
            title={t("Previous week")}
          >
            <Icon name="left" size={15} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => shiftWeek(1)}
            aria-label={t("Next week")}
            title={t("Next week")}
          >
            <Icon name="right" size={15} />
          </button>
          <div className="view-switch" role="group" aria-label={t("Timetable view")}>
            <button
              type="button"
              className={view === "day" ? "active" : ""}
              aria-pressed={view === "day"}
              onClick={() => chooseView("day")}
            >
              {t("Day")}
            </button>
            <button
              type="button"
              className={view === "week" ? "active" : ""}
              aria-pressed={view === "week"}
              onClick={() => chooseView("week")}
            >
              {t("Week")}
            </button>
          </div>
          <button
            type="button"
            className="today-link"
            onClick={() => setDay(startOfDay(new Date()))}
          >
            <Icon name="refresh" size={14} />
            <span>{t("Today")}</span>
          </button>
        </div>
      </div>

      <div className="timetable-divider" />

      {view === "week" && narrow ? (
        <div className="week-agenda">
          {weekDays.map((date) => {
            const dayEvents = eventsFor(date);
            const today = sameDay(date, new Date());
            return (
              <section
                key={date.toISOString()}
                className={`week-agenda-day ${today ? "today" : ""}`}
              >
                <button
                  type="button"
                  className="week-agenda-head"
                  onClick={() => {
                    setDay(startOfDay(date));
                    chooseView("day");
                  }}
                >
                  <span>{today ? t("TODAY") : formatWeekdayShort(date)}</span>
                  <strong>{formatNumber(date.getDate())}</strong>
                  <Icon name="right" size={13} />
                </button>
                {dayEvents.length === 0 ? (
                  <span className="week-empty">{t("No events")}</span>
                ) : (
                  <div className="week-lessons">
                    {dayEvents.map((event) => (
                      <article
                        key={event.id}
                        className="week-lesson"
                        style={{
                          borderLeftColor: classTintFor(
                            profile,
                            event.courseName ?? event.title,
                          ),
                        }}
                      >
                        <span className="week-lesson-time">
                          {event.allDay || !event.startAt
                            ? t("All day")
                            : `${formatClock(parseWhen(event.startAt) as Date)}${
                                event.endAt
                                  ? ` – ${formatClock(parseWhen(event.endAt) as Date)}`
                                  : ""
                              }`}
                        </span>
                        <strong className="week-lesson-title">{event.title}</strong>
                        {event.location && (
                          <span className="lesson-meta">
                            {t("Room: {location}", { location: event.location })}
                          </span>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : view === "week" ? (
        <div
          className="week-grid"
          style={{ "--week-columns": weekDays.length } as CSSProperties}
        >
          {weekDays.map((date) => {
            const dayEvents = eventsFor(date);
            const today = sameDay(date, new Date());
            return (
              <section
                key={date.toISOString()}
                className={`week-column ${today ? "today" : ""}`}
              >
                <button
                  type="button"
                  className="week-day-head"
                  onClick={() => {
                    setDay(startOfDay(date));
                    chooseView("day");
                  }}
                >
                  <span>{today ? t("TODAY") : formatWeekdayShort(date).toUpperCase()}</span>
                  <strong>{formatNumber(date.getDate())}</strong>
                </button>
                {dayEvents.length === 0 ? (
                  <span className="week-empty">{t("No events")}</span>
                ) : (
                  <div className="week-lessons">
                    {dayEvents.map((event) => (
                      <article
                        key={event.id}
                        className="week-lesson"
                        style={{
                          borderLeftColor: classTintFor(
                            profile,
                            event.courseName ?? event.title,
                          ),
                        }}
                      >
                        <span className="week-lesson-time">
                          {event.allDay || !event.startAt
                            ? t("All day")
                            : formatClock(parseWhen(event.startAt) as Date)}
                        </span>
                        <strong className="week-lesson-title">{event.title}</strong>
                        {event.location && (
                          <span className="lesson-meta">
                            {t("Room: {location}", { location: event.location })}
                          </span>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : events.length === 0 ? (
        <div className="timetable-empty">
          <Icon name="calendar" size={38} />
          <strong>{t("Nothing scheduled")}</strong>
          <span>{t("Canvas has no events on this day.")}</span>
        </div>
      ) : (
        <div className="lesson-list">
          {events.map((event) => (
            <article key={event.id} className="lesson-row">
              <div className="lesson-times">
                <strong>
                  {event.allDay || !event.startAt
                    ? t("All day")
                    : formatClock(parseWhen(event.startAt) as Date)}
                </strong>
                <span>
                  {event.endAt && !event.allDay
                    ? formatClock(parseWhen(event.endAt) as Date)
                    : ""}
                </span>
              </div>
              <span
                className="lesson-row-stripe"
                style={{ background: classTintFor(profile, event.courseName ?? event.title) }}
              />
              <div className="lesson-body">
                <div className="lesson-title-line">
                  <strong>{event.title}</strong>
                </div>
                {event.courseName && (
                  <span className="lesson-meta">
                    {courseName(profile, event.courseName)}
                  </span>
                )}
                {event.location && (
                  <span className="lesson-meta">
                            {t("Room: {location}", { location: event.location })}
                          </span>
                )}
                {event.htmlUrl && !preview && (
                  <div className="lesson-links">
                    <button
                      type="button"
                      className="link-chip"
                      onClick={() => void openExternal(event.htmlUrl ?? "")}
                    >
                      <Icon name="external" size={12} />
                      <span>{t("Open in Canvas")}</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="card canvas-due-week">
        <div className="card-heading">
          <h3>{t("Due this week")}</h3>
        </div>
        {dueThisWeek.length === 0 ? (
          <p className="empty-copy">{t("No assignments due in this week.")}</p>
        ) : (
          <div className="compact-list">
            {dueThisWeek.map((task) => (
              <button
                key={task.id}
                type="button"
                className="task-compact"
                onClick={() => onOpenTask(task.id)}
                title={task.title}
              >
                <span
                  className="task-dot"
                  style={{ background: classTintFor(profile, task.courseName) }}
                />
                <div className="task-compact-copy">
                  <strong>{task.title}</strong>
                  <small>{courseName(profile, task.courseName)}</small>
                </div>
                <span className={`task-time ${isOverdue(task) ? "danger" : ""}`}>
                  {dueShort(task.dueAt)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Courses({
  dashboard,
  profile,
  narrow,
  preview,
  onOpenTask,
}: {
  dashboard: CanvasDashboard;
  profile: LocalProfile;
  narrow: boolean;
  preview: boolean;
  onOpenTask: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [files, setFiles] = useState<CanvasFile[] | null>(null);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const course: CanvasCourseSummary | null =
    dashboard.courses.find((item) => item.id === selected) ?? null;

  const wasNarrow = useRef(narrow);
  useEffect(() => {
    const enteredNarrow = narrow && !wasNarrow.current;
    wasNarrow.current = narrow;
    if (narrow) {
      if (enteredNarrow || (selected !== null && !dashboard.courses.some((item) => item.id === selected))) {
        setSelected(null);
      }
      return;
    }
    if (selected !== null && dashboard.courses.some((item) => item.id === selected)) return;
    const first = dashboard.courses[0];
    if (first) void open(first);
    // Only react to courses changing, not to each selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dashboard.courses, narrow]);

  const open = async (target: CanvasCourseSummary) => {
    setSelected(target.id);
    setFiles(null);
    setFilesError(null);
    setSaved(null);
    setLoadingFiles(true);
    if (preview) {
      setFiles(createCanvasPreviewCourseFiles(target.id));
      setLoadingFiles(false);
      return;
    }
    try {
      setFiles(await invoke<CanvasFile[]>("canvas_course_files", { courseId: target.id }));
    } catch (cause) {
      setFilesError(errorText(cause));
    } finally {
      setLoadingFiles(false);
    }
  };

  const download = async (file: CanvasFile) => {
    if (preview) {
      setFilesError(null);
      setSaved(t("Preview only — no file was downloaded."));
      return;
    }
    if (!file.url) {
      setFilesError(t("Canvas did not give a download link for that file."));
      return;
    }
    const destination = await saveDialog({ defaultPath: file.name });
    if (!destination) return;
    setFilesError(null);
    try {
      const path = await invoke<string>("canvas_download_file", {
        url: file.url,
        destination,
        fileId: file.id,
      });
      setSaved(path);
    } catch (cause) {
      setFilesError(errorText(cause));
    }
  };

  return (
    <div className={`tasks-layout ${course ? "show-detail" : ""}`}>
      <section className="task-list-panel">
        <div className="task-controls">
          {narrow && (
            <div className="phone-title-row">
              <h2 className="phone-page-title">{t("Courses")}</h2>
            </div>
          )}
          <div className="canvas-toolbar">
            <span className="canvas-toolbar-label">{t("Your courses")}</span>
            <span className="canvas-toolbar-count">
              {formatNumber(dashboard.courses.length)}
            </span>
          </div>
        </div>
        <div className="task-list-scroll">
          {dashboard.courses.length === 0 ? (
            <div className="empty-state small">
              <Icon name="book" size={31} />
              <strong>{t("No active courses")}</strong>
              <span>{t("Courses you are enrolled in on Canvas appear here.")}</span>
            </div>
          ) : (
            dashboard.courses.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`task-list-row ${item.id === selected ? "selected" : ""}`}
                onClick={() => void open(item)}
              >
                <span
                  className="task-list-stripe"
                  style={{ background: classTintFor(profile, item.name, item.code) }}
                />
                <span className="task-list-copy">
                  <strong>{courseName(profile, item.name, item.code)}</strong>
                  <small>
                    {item.code || t("Canvas course")}
                    {item.grade ? ` · ${item.grade}` : ""}
                  </small>
                </span>
                <span className="task-list-due">
                  {item.score && <span>{item.score}</span>}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="task-detail-panel">
        {course && (
          <button type="button" className="mobile-back" onClick={() => setSelected(null)}>
            <Icon name="left" size={15} />
            <span>{t("All courses")}</span>
          </button>
        )}
        {!course ? (
          <div className="empty-state">
            <Icon name="book" size={38} />
            <strong>{t("Select a course")}</strong>
            <span>{t("Its grade, assignments and files open here.")}</span>
          </div>
        ) : (
          <div className="task-detail">
            <div className="detail-badges">
              <span
                className="pill outline"
                style={{ color: classTintFor(profile, course.name, course.code) }}
              >
                {(course.code || t("CANVAS COURSE")).toUpperCase()}
              </span>
            </div>
            <h2>{courseName(profile, course.name, course.code)}</h2>
            <div className="detail-grid">
              <CanvasDetailRow
                label={t("Current score")}
                value={course.score ?? t("Not released")}
              />
              <CanvasDetailRow
                label={t("Grade")}
                value={course.grade ?? t("Not released")}
              />
            </div>

            <section className="detail-card">
              <header className="file-card-head">
                <h4>{t("ASSIGNMENTS")}</h4>
              </header>
              {dashboard.tasks.filter((task) => task.courseId === course.id).length === 0 ? (
                <p className="assignment-empty">{t("No assignments in this course.")}</p>
              ) : (
                <div className="compact-list">
                  {dashboard.tasks
                    .filter((task) => task.courseId === course.id)
                    .map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        className="task-compact"
                        onClick={() => onOpenTask(task.id)}
                        title={task.title}
                      >
                        <span
                          className="task-dot"
                          style={{ background: classTintFor(profile, task.courseName) }}
                        />
                        <div className="task-compact-copy">
                          <strong>{task.title}</strong>
                          <small>{submissionLabel(task)}</small>
                        </div>
                        <span className={`task-time ${isOverdue(task) ? "danger" : ""}`}>
                          {dueShort(task.dueAt)}
                        </span>
                      </button>
                    ))}
                </div>
              )}
            </section>

            <section className="detail-card">
              <header className="file-card-head">
                <h4>{t("FILES")}</h4>
              </header>
              {filesError && (
                <div className="notice-line error" role="alert">
                  <Icon name="warning" size={13} />
                  <span>{filesError}</span>
                </div>
              )}
              {saved && (
                <div className="notice-line success">
                  <Icon name="tasks" size={13} />
                  <span>{saved}</span>
                </div>
              )}
              {loadingFiles ? (
                <p className="assignment-empty">{t("Loading files…")}</p>
              ) : !files || files.length === 0 ? (
                <p className="assignment-empty">
                  {files
                    ? t("This course has no files you can see.")
                    : t("Choose the course again to load its files.")}
                </p>
              ) : (
                <div className="file-list">
                  {files.map((file) => (
                    <div className="file-row" key={file.id}>
                      <FileTypeBadge name={file.name} profile={profile} />
                      <span className="file-copy">
                        <span className="file-name">{file.name}</span>
                        <small className="file-meta">
                          {fileKindLabel(file)}
                          {file.size ? ` · ${fileSizeLabel(file.size)}` : ""}
                        </small>
                      </span>
                      <button
                        type="button"
                        className="secondary-button compact"
                        onClick={() => void download(file)}
                      >
                        {t("Download")}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </section>
    </div>
  );
}

function Files({
  profile,
  narrow,
  preview,
}: {
  profile: LocalProfile;
  narrow: boolean;
  preview: boolean;
}) {
  const [files, setFiles] = useState<CanvasFile[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const visibleFiles = useMemo(() => {
    const files_ = files ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return files_;
    return files_.filter(
      (file) =>
        file.name.toLowerCase().includes(needle) ||
        fileKindLabel(file).toLowerCase().includes(needle),
    );
  }, [files, query]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (preview) {
      setFiles(createCanvasPreviewMyFiles());
      setLoading(false);
      return;
    }
    try {
      setFiles(await invoke<CanvasFile[]>("canvas_my_files"));
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setLoading(false);
    }
  }, [preview]);

  useEffect(() => {
    void load();
  }, [load]);

  const upload = async () => {
    if (preview) {
      setError(null);
      setSaved(t("Preview only — uploads are not sent to Canvas."));
      return;
    }
    const chosen = await openDialog({ multiple: false, directory: false });
    if (typeof chosen !== "string") return;
    setBusy(true);
    setError(null);
    setSaved(null);
    try {
      await invoke("canvas_upload_my_file", { path: chosen });
      await load();
      setSaved(t("Uploaded to your Canvas files."));
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  };

  const download = async (file: CanvasFile) => {
    if (preview) {
      setError(null);
      setSaved(t("Preview only — no file was downloaded."));
      return;
    }
    if (!file.url) {
      setError(t("Canvas did not give a download link for that file."));
      return;
    }
    const destination = await saveDialog({ defaultPath: file.name });
    if (!destination) return;
    setError(null);
    try {
      setSaved(
        await invoke<string>("canvas_download_file", {
          url: file.url,
          destination,
          fileId: file.id,
        }),
      );
    } catch (cause) {
      setError(errorText(cause));
    }
  };

  return (
    <div className={narrow ? "canvas-files" : "canvas-files wide"}>
      <div className="page-heading canvas-files-head">
        <div>
          <h2>{t("Your files")}</h2>
          <p>
            {files && files.length > 0
              ? t("Uploaded to Canvas · {count} files", { count: files.length })
              : t("Files you upload to Canvas appear here.")}
          </p>
          <p className="canvas-files-note">
            {t("Uploading adds a file to your Canvas account's Files area. It is stored in Canvas, not on this device.")}
          </p>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={() => void upload()}
          disabled={busy}
        >
          <Icon name="plus" size={14} />
          {busy ? t("Uploading…") : t("Upload a file")}
        </button>
      </div>

      {files && files.length > 0 && (
        <div className="search-field canvas-files-search">
          <Icon name="search" size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Search your files")}
            aria-label={t("Search your files")}
          />
          {query && (
            <button
              type="button"
              className="clear-search"
              onClick={() => setQuery("")}
              aria-label={t("Clear search")}
            >
              <Icon name="close" size={13} />
            </button>
          )}
        </div>
      )}

      <section className="card">

        {error && (
          <div className="error-banner" role="alert">
            <Icon name="warning" size={16} />
            <span>{error}</span>
            <button type="button" className="link-button" onClick={() => void load()}>
              {t("Retry")}
            </button>
          </div>
        )}
        {saved && <p className="canvas-saved">{saved}</p>}

        {loading ? (
          <p className="empty-copy">{t("Loading your files…")}</p>
        ) : !files || files.length === 0 ? (
          <p className="empty-copy">
            {t("No files in your Canvas files yet. Upload one with the button above.")}
          </p>
        ) : visibleFiles.length === 0 ? (
          <p className="empty-copy">
            {t("No files match “{query}”.", { query: query.trim() })}
          </p>
        ) : (
          <div className="file-list">
            {visibleFiles.map((file) => (
              <div className="file-row" key={file.id}>
                <FileTypeBadge name={file.name} profile={profile} />
                <span className="file-copy">
                  <span className="file-name">{file.name}</span>
                  <small className="file-meta">
                    {fileKindLabel(file)}
                    {file.size ? ` · ${fileSizeLabel(file.size)}` : ""}
                  </small>
                </span>
                <button
                  type="button"
                  className="secondary-button compact"
                  onClick={() => void download(file)}
                >
                  {t("Download")}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
