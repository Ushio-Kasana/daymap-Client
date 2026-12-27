import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type {
  ClassTarget,
  Dashboard,
  DaymapUser,
  LocalProfile,
  MainSection,
  OverdueSettings,
  Section,
} from "../types";
import { errorText, invoke, isTauri, listen } from "../api";
import {
  buildDeviceConfigDocument,
  configSignature,
  parseConfig,
} from "../configShare";
import type { AccountsState } from "../accounts";
import {
  heldSyncDocument,
  loadSyncRevision,
  saveSyncRevision,
  setSyncDocument,
  type ReceivedDocument,
} from "../pairing";
import { schoolLabel, taskIsOverdue, updatedLabel } from "../dates";
import {
  avatarSource,
  emptyLocalProfile,
  loadAlertedVersion,
  loadCanvasConfig,
  loadSharedAppearance,
  localDisplayName,
  localInitials,
  profileKey,
  saveAlertedVersion,
  saveCanvasConfig,
  saveLocalProfile,
  saveSharedAppearance,
} from "../localProfile";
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
  hideNativeTabBar,
  nativeTabSection,
  nativeTabSymbol,
  supportsNativeTabBar,
  updateNativeTabBar,
  type NativeTabItem,
} from "../nativeTabBar";
import { useNarrowScreen } from "../useNarrowScreen";
import { t, useLanguage } from "../i18n";
import {
  installHint,
  isNewerVersion,
  type UpdaterController,
} from "../updater";
import { Tasks } from "./Tasks";
import { Timetable } from "./Timetable";
import { Overview, type OverviewOpen } from "./Overview";
import { Messages } from "./Messages";
import { Notices } from "./Notices";
import { Settings } from "./Settings";
import { ClassPanel } from "./ClassPanel";
import { ProfileSwitcher } from "./ProfileSwitcher";

interface AppShellProps {
  user: DaymapUser;
  dashboard: Dashboard | null;
  section: Section;
  onSection: (section: Section) => void;
  loading: boolean;
  error: string | null;
  demo: boolean;
  onRefresh: () => void;
  onOpenDaymap: () => void;
  onSignOut: () => void;
  onMarkMessageRead: (messageId: number) => void;
  refreshMinutes: number;
  onRefreshMinutesChange: (minutes: number) => void;
  /// Set when a Canvas account is connected too, so the sidebar can switch.
  onSwitchPortal?: () => void;
  /// True while this Daymap account is a guest session that saves nothing.
  guest: boolean;
  updater: UpdaterController;
  overdueSettings: OverdueSettings;
  overdueSettingsError: string | null;
  onOverdueSettingsChange: (settings: OverdueSettings) => void;
  /// True while the add-account sheet is over the app, so the native iOS tab
  /// bar hides instead of floating over the sheet.
  overlayOpen?: boolean;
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
}

const NAV: Array<{ id: MainSection; label: string; icon: IconName }> = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
  { id: "messages", label: "Messages", icon: "messages" },
  { id: "notices", label: "Notices", icon: "notices" },
  { id: "timetable", label: "Timetable", icon: "timetable" },
];

const TITLES: Record<Section, string> = {
  overview: "Overview",
  tasks: "Tasks",
  messages: "Messages",
  notices: "Notices",
  timetable: "Timetable",
  appearance: "Appearance",
  settings: "Settings",
};

export function AppShell({
  user,
  dashboard,
  section,
  onSection,
  loading,
  error,
  demo,
  onRefresh,
  onOpenDaymap,
  onSignOut,
  onMarkMessageRead,
  refreshMinutes,
  onRefreshMinutesChange,
  onSwitchPortal,
  guest,
  updater,
  overdueSettings,
  overdueSettingsError,
  onOverdueSettingsChange,
  accounts,
  overlayOpen = false,
  onSwitchAccount,
  onRemoveAccount,
  onAddAccount,
  onSignInAccount,
  onToggleBiometric,
}: AppShellProps) {
  const language = useLanguage();
  const [classTarget, setClassTarget] = useState<ClassTarget | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  // A summary card or a row on Overview names what it opens, so the target
  // travels with the page change instead of the user hunting for it again.
  const [overviewFocus, setOverviewFocus] = useState<OverviewOpen | null>(null);
  const openFromOverview = useCallback((target: OverviewOpen) => {
    setOverviewFocus(target);
    onSection(
      target.kind === "tasks" || target.kind === "task"
        ? "tasks"
        : target.kind === "messages" || target.kind === "message"
          ? "messages"
          : "notices",
    );
  }, [onSection]);
  // A guest and the sample preview never load a saved profile: names, class
  // names, teacher names, colours and photos stay at their defaults.
  const [localProfile, setLocalProfile] = useState<LocalProfile>(() =>
    demo || guest ? emptyLocalProfile() : loadSharedAppearance(),
  );
  // The school picture is fetched once per launch (and on Refresh) and kept by
  // the backend, so the avatar never shows initials and then swaps a moment
  // later. Nothing is requested while the picture is switched off.
  const [daymapPhoto, setDaymapPhoto] = useState("");
  const [photoStatus, setPhotoStatus] = useState<
    "idle" | "loading" | "ready" | "missing"
  >("idle");
  const loadDaymapPhoto = useCallback(
    async (refresh = false) => {
      if (!isTauri() || demo || guest) return;
      setPhotoStatus("loading");
      try {
        const photo = await invoke<string>("load_profile_photo", { refresh });
        setDaymapPhoto(photo);
        setPhotoStatus("ready");
      } catch {
        setDaymapPhoto("");
        setPhotoStatus("missing");
      }
    },
    [demo, guest],
  );
  useEffect(() => {
    if (guest) {
      // Never show or delete the saved account's picture in a guest session.
      setDaymapPhoto("");
      setPhotoStatus("idle");
      return;
    }
    if (!localProfile.useDaymapPhoto) {
      setDaymapPhoto("");
      setPhotoStatus("idle");
      if (isTauri() && !demo) {
        void invoke("forget_profile_photo").catch(() => undefined);
      }
      return;
    }
    void loadDaymapPhoto();
  }, [localProfile.useDaymapPhoto, loadDaymapPhoto, guest, demo]);

  const openClass = useCallback((target: ClassTarget) => {
    setClassTarget(target);
  }, []);

  // The local profile follows the signed-in account. The key already loaded is
  // tracked separately from the user object, so a refreshed copy of the same
  // account cannot reload the profile and undo unsaved changes mid-session.
  const loadedAccount = useRef(
    user ? `${guest ? "guest" : demo ? "demo" : "live"}:${profileKey(user)}` : "",
  );
  useEffect(() => {
    const account = user
      ? `${guest ? "guest" : demo ? "demo" : "live"}:${profileKey(user)}`
      : "";
    if (account === loadedAccount.current) return;
    loadedAccount.current = account;
    setLocalProfile(guest || demo ? emptyLocalProfile() : loadSharedAppearance());
  }, [user, demo, guest]);

  const changeLocalProfile = useCallback(
    (profile: LocalProfile) => {
      setLocalProfile(profile);
      // A guest session saves nothing on this device.
      if (guest) return;
      saveLocalProfile(user, demo, profile);
      if (!demo) saveSharedAppearance(profile);
    },
    [user, demo, guest],
  );

  // Pairing is device-wide: the document carries the shared Daymap profile,
  // the overdue rules and Canvas's own appearance, so one link keeps both
  // portals in step on the other device. The revision is the moment of the
  // last change made here, so simply opening the app cannot overwrite a change
  // made later on the other device.
  const syncState = useRef({ signature: "", revision: 0 });
  // False until the document the background service already holds has been
  // read back. Publishing before that could stamp a fresh revision on this
  // device's old profile and overwrite the one that just arrived.
  const [syncReady, setSyncReady] = useState(false);

  useEffect(() => {
    if (!isTauri() || demo || guest || !syncReady) return;
    const canvas = loadCanvasConfig();
    const signature = configSignature(localProfile, overdueSettings, canvas);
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

    // A teacher's name arrives one keystroke at a time, so the announcement
    // waits for a moment of quiet instead of sending every letter.
    const timer = window.setTimeout(() => {
      void setSyncDocument(
        "shared",
        buildDeviceConfigDocument(localProfile, overdueSettings),
        revision,
      ).catch(() => {
        // Not being able to announce right now only delays the change.
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [localProfile, overdueSettings, demo, guest, syncReady]);

  // A configuration arriving from the paired device replaces the local one
  // without asking: that is what pairing means. It is recorded in `syncState`
  // first so the effect above sees it as already sent and does not echo it
  // straight back.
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
        changeLocalProfile(contents.profile);
        if (contents.settings) onOverdueSettingsChange(contents.settings);
        if (contents.canvas) saveCanvasConfig(contents.canvas);
      } catch {
        // An unreadable configuration is ignored rather than applied empty.
      }
    },
    [overdueSettings, changeLocalProfile, onOverdueSettingsChange],
  );

  // Register the listener first, then read back what the service already
  // holds: a paired device can hand over a newer configuration before this
  // screen mounts, and that event would otherwise be missed.
  useEffect(() => {
    if (!isTauri() || demo || guest) return;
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
  }, [demo, guest, applySyncedConfiguration]);

  // The gradient the current theme paints, if any. Resolved once so the canvas
  // layer and the surface colours derived from it cannot disagree.
  const activeThemeGradient = useMemo(
    () =>
      isGradientTheme(localProfile.theme)
        ? activeGradient(
            localProfile.theme,
            localProfile.customTheme,
            localProfile.gradientPresets,
          )
        : null,
    [localProfile.theme, localProfile.customTheme, localProfile.gradientPresets],
  );

  // A theme preset overrides the operating system colours; no preset leaves
  // the app following the system setting. Advanced gradients also pick their
  // own light or dark surface from the colours the user chose, and the user
  // can override the accent on top of any theme. This runs before paint so a
  // restored text size or density does not briefly show the defaults.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (localProfile.theme) root.dataset.theme = localProfile.theme;
    else delete root.dataset.theme;
    root.dataset.density = localProfile.density;
    root.dataset.textSize = localProfile.textSize;
    root.dataset.font = localProfile.font;
    if (localProfile.reduceMotion) root.dataset.reduceMotion = "true";
    else delete root.dataset.reduceMotion;
    if (localProfile.reduceTransparency) root.dataset.reduceTransparency = "true";
    else delete root.dataset.reduceTransparency;

    const surface = activeThemeGradient
      ? customThemeSurface(activeThemeGradient)
      : null;
    if (surface) root.dataset.surface = surface;
    else delete root.dataset.surface;

    const accent =
      localProfile.accent ||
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
    localProfile.theme,
    localProfile.accent,
    localProfile.density,
    localProfile.textSize,
    localProfile.font,
    localProfile.reduceMotion,
    localProfile.reduceTransparency,
  ]);

  // Counts the user's own reloads. Pages use it to ask the backend for fresh
  // data; without it, anything already saved in this run is reused silently.
  const [reloadToken, setReloadToken] = useState(0);
  // The reload job reports each step it saves, so the bar can say which one is
  // running and how many are left.
  const [refreshProgress, setRefreshProgress] = useState<{
    label: string;
    done: number;
    total: number;
    finished: boolean;
    background?: boolean;
  } | null>(null);
  useEffect(() => {
    if (!isTauri()) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    void listen<{
      label: string;
      done: number;
      total: number;
      finished: boolean;
      background?: boolean;
    }>("cache-refresh-progress", (event) => {
      if (!disposed) setRefreshProgress(event.payload.finished ? null : event.payload);
    }).then((off) => {
      if (disposed) off();
      else stop = off;
    });
    return () => {
      disposed = true;
      stop?.();
    };
  }, []);
  const reload = useCallback(() => {
    setReloadToken((value) => value + 1);
    // The section on screen is refreshed first, then the rest in the background.
    if (isTauri()) {
      void invoke("refresh_all", { section }).catch(() => {});
    }
    onRefresh();
  }, [onRefresh, section]);

  const accountName = localDisplayName(user, localProfile);
  const overdue =
    dashboard?.tasks.filter((task) => taskIsOverdue(task, overdueSettings)).length ?? 0;
  const unread = dashboard?.messages.filter((message) => !message.read).length ?? 0;
  const flush = section === "messages" || section === "notices";
  // A release is announced once. Update alerts are off by default, so the
  // banner only appears when the user asks for a check; with them on it shows
  // for a version newer than the one last announced on this device and then
  // stays quiet until another release passes it.
  const [alertedVersion, setAlertedVersion] = useState(() =>
    loadAlertedVersion(user, demo),
  );
  useEffect(() => {
    setAlertedVersion(loadAlertedVersion(user, demo));
  }, [user, demo]);
  const availableUpdate = updater.available;
  const announceUpdate =
    Boolean(availableUpdate) &&
    !updater.dismissed &&
    (updater.manualCheck ||
      (localProfile.updateAlerts &&
        isNewerVersion(availableUpdate!.version, alertedVersion)));
  useEffect(() => {
    if (!availableUpdate || !announceUpdate) return;
    if (!isNewerVersion(availableUpdate.version, alertedVersion)) return;
    saveAlertedVersion(user, demo, availableUpdate.version);
    setAlertedVersion(availableUpdate.version);
  }, [availableUpdate, announceUpdate, alertedVersion, user, demo]);
  // On a phone Appearance is reached from Settings, so its tab is hidden and
  // the Settings tab stays selected while either half is open.
  const narrow = useNarrowScreen();
  // iOS keeps the page scrolled to a focused field after the keyboard is put
  // away, and the field keeps focus, so the message view stayed shifted under
  // the status bar with the reply box floating mid-screen. When the keyboard
  // closes, drop focus and return the page to the top.
  const keyboardOpen = useRef(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !narrow) return;
    const onResize = () => {
      const open = window.innerHeight - viewport.height > 120;
      if (!open && keyboardOpen.current) {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active.matches("input, textarea")) {
          active.blur();
        }
        window.scrollTo(0, 0);
      }
      keyboardOpen.current = open;
    };
    viewport.addEventListener("resize", onResize);
    return () => viewport.removeEventListener("resize", onResize);
  }, [narrow]);

  // The refresh button is gone on a phone: a swipe down from the top of a page
  // asks Daymap for fresh data instead.
  const [pull, setPull] = useState(0);
  const pullStart = useRef<number | null>(null);
  const hasBackground = Boolean(
    localProfile.background || localProfile.backgroundImage,
  );
  // Colour and advanced themes paint the whole window themselves; Light,
  // Dark and System leave the plain surface to CSS. Saved gradients use the
  // same path through their `custom:<id>` theme id.
  const themePreset = THEME_OPTIONS.find(
    (option) => option.id === localProfile.theme && option.colour,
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
  const backgroundClass = [
    localProfile.sidebarCollapsed ? "sidebar-collapsed" : "",
    themeCanvas ? "theme-gradient" : "",
    hasBackground ? "has-background" : "",
    !localProfile.backgroundImage && localProfile.background
      ? `bg-${localProfile.background}`
      : "",
    hasBackground && localProfile.backgroundFull ? "full-background" : "",
  ]
    .filter(Boolean)
    .join(" ");
  // The picture is its own layer so dim and blur can be controlled without
  // blurring the interface above it. The veil follows the theme's surface
  // colour, so a picture stays readable in light and dark themes.
  const backgroundPhoto = localProfile.backgroundImage
    ? {
        backgroundImage: `linear-gradient(color-mix(in srgb, var(--bg) ${localProfile.backgroundDim}%, transparent), color-mix(in srgb, var(--bg) ${localProfile.backgroundDim}%, transparent)), url("${localProfile.backgroundImage}")`,
        backgroundSize: localProfile.backgroundFit,
        backgroundPosition: "center",
        filter: localProfile.backgroundBlur
          ? `blur(${localProfile.backgroundBlur}px)`
          : undefined,
      }
    : undefined;

  // Sections hidden or reordered in Appearance apply here; Appearance and
  // Settings stay pinned at the bottom of the sidebar.
  const visibleNav = useMemo(() => {
    const order = localProfile.sectionOrder;
    return [...NAV]
      .sort((left, right) => order.indexOf(left.id) - order.indexOf(right.id))
      .filter((item) => !localProfile.hiddenSections.includes(item.id));
  }, [localProfile.sectionOrder, localProfile.hiddenSections]);

  // iOS gets a native Liquid Glass bar drawn by a Swift plugin, and the CSS bar
  // steps aside while it is up. Every other platform keeps the CSS one.
  const nativeBar = useRef(supportsNativeTabBar());
  useEffect(() => {
    if (!nativeBar.current) return;
    const root = document.documentElement;
    if (!narrow || overlayOpen) {
      delete root.dataset.nativeTabbar;
      void hideNativeTabBar();
      return;
    }
    const items: NativeTabItem[] = visibleNav.map((item) => ({
      id: item.id,
      label: t(item.label),
      symbol: nativeTabSymbol(item.id),
      badge: localProfile.showBadges
        ? item.id === "tasks"
          ? overdue
          : item.id === "messages"
            ? unread
            : 0
        : 0,
    }));
    items.push({
      id: "settings",
      label: t("Settings"),
      symbol: nativeTabSymbol("settings"),
      badge: 0,
    });
    const accent = getComputedStyle(root).getPropertyValue("--accent").trim();
    void updateNativeTabBar(
      items,
      section === "appearance" ? "settings" : section,
      accent,
    ).then((shown) => {
      if (shown) root.dataset.nativeTabbar = "true";
      else delete root.dataset.nativeTabbar;
    });
  }, [
    language,
    narrow,
    overlayOpen,
    visibleNav,
    section,
    overdue,
    unread,
    localProfile.showBadges,
    localProfile.accent,
    activeThemeGradient,
  ]);

  // Taps on the native bar come back through the page's own handler, so React
  // stays the only thing that decides which section is open.
  useEffect(() => {
    if (!nativeBar.current) return;
    const bridge = window as Window & { __daymapGlassTab?: (id: string) => void };
    bridge.__daymapGlassTab = (id: string) => {
      const next = nativeTabSection(id);
      if (!next) return;
      if (next !== "settings" && localProfile.hiddenSections.includes(next)) return;
      onSection(next);
    };
    return () => {
      delete bridge.__daymapGlassTab;
    };
  }, [onSection, localProfile.hiddenSections]);

  // Open the page chosen in Appearance once per launch. A hidden page falls
  // back to the first visible one instead.
  const defaultOpened = useRef(false);
  useEffect(() => {
    if (defaultOpened.current) return;
    defaultOpened.current = true;
    const preferred = localProfile.defaultSection;
    if (preferred === section) return;
    if (preferred === "appearance" || preferred === "settings") {
      onSection(preferred);
      return;
    }
    if (!localProfile.hiddenSections.includes(preferred)) onSection(preferred);
  }, []);

  useEffect(() => {
    if (section === "appearance" || section === "settings") return;
    if (localProfile.hiddenSections.includes(section)) {
      onSection(visibleNav[0]?.id ?? "overview");
    }
  }, [section, localProfile.hiddenSections, visibleNav, onSection]);

  // What the app is doing right now, for the phone banner at the very top of the
  // screen: a reload, a first load, or the quiet cache filling itself.
  const activityLabel = refreshProgress
    ? refreshProgress.background
      ? t("Caching offline data")
      : refreshProgress.total > 0
        ? `${t("Refreshing {done} of {total}", {
            done: Math.min(refreshProgress.done + 1, refreshProgress.total),
            total: refreshProgress.total,
          })}${refreshProgress.label ? ` · ${refreshProgress.label}` : ""}`
        : t("Refreshing…")
    : loading && dashboard && !demo
      ? t("Refreshing…")
      : null;

  const avatarPhoto = avatarSource(localProfile, daymapPhoto);

  return (
    <div className={`app-shell ${backgroundClass}`}>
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
            style={
              localProfile.avatarColour
                ? { background: localProfile.avatarColour }
                : undefined
            }
          >
            {avatarPhoto ? (
              <img className="avatar-photo" src={avatarPhoto} alt="" />
            ) : (
              localInitials(user, localProfile)
            )}
          </div>
          <div className="account-copy">
            <strong title={accountName}>{accountName}</strong>
            <span title={schoolLabel(user)}>{schoolLabel(user)}</span>
          </div>
          {demo && <span className="demo-pill">{t("DEMO")}</span>}
          {guest && <span className="demo-pill guest-pill">{t("GUEST")}</span>}
        </div>

        <nav className="nav-list" aria-label={t("Main navigation")}>
          {visibleNav.map((item) => {
            const badge =
              item.id === "tasks" ? overdue : item.id === "messages" ? unread : 0;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-row ${section === item.id ? "active" : ""}`}
                onClick={() => onSection(item.id)}
                aria-label={t(item.label)}
                title={t(item.label)}
                aria-current={section === item.id ? "page" : undefined}
              >
                <Icon name={item.icon} size={19} />
                <span>{t(item.label)}</span>
                {localProfile.showBadges && badge > 0 && (
                  <b className={`badge ${item.id === "tasks" ? "red" : "blue"}`}>
                    {badge}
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
            onClick={() => onSection("appearance")}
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
            onClick={() => onSection("settings")}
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
        </div>

        <div className="sidebar-spacer" />

        <div className="sidebar-footer">
          <div className="update-copy">
            <span>
              {demo
                ? t("Preview mode")
                : dashboard?.offline
                  ? t("Offline · saved {time}", {
                      time: updatedLabel(dashboard.fetchedAt),
                    })
                  : updatedLabel(dashboard?.fetchedAt)}
            </span>
            {error && !demo && <small title={error}>{error}</small>}
          </div>
          <button
            type="button"
            className="icon-button sidebar-collapse-button"
            title={localProfile.sidebarCollapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            aria-label={localProfile.sidebarCollapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            onClick={() =>
              changeLocalProfile({
                ...localProfile,
                sidebarCollapsed: !localProfile.sidebarCollapsed,
              })
            }
          >
            <Icon name={localProfile.sidebarCollapsed ? "right" : "left"} size={16} />
          </button>
                      <button
              type="button"
              className="icon-button"
              title={t("Refresh")}
              aria-label={t("Refresh dashboard")}
              onClick={reload}
              disabled={loading || demo}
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
            <span>{t("Switch to Canvas")}</span>
          </button>
        )}

        <button type="button" className="signout-button" onClick={onSignOut}>
          <Icon name={demo ? "sparkles" : "logout"} size={15} />
          <span>{demo ? t("Exit preview") : guest ? t("Sign out of guest") : t("Sign out")}</span>
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar" data-section={section}>
          <h1>{t(TITLES[section])}</h1>
          <div className="topbar-actions">
            {demo && <span className="sample-pill">{t("SAMPLE DATA")}</span>}
            {loading && <span className="spinner" title={t("Refreshing")} />}
            {!demo && !guest && (
              <button
                type="button"
                className="profile-switch-button"
                onClick={() => setSwitcherOpen(true)}
                title={t("Switch profile")}
                aria-label={t("Switch profile")}
              >
                <span
                  className="avatar profile-switch-avatar"
                  style={
                    localProfile.avatarColour
                      ? { background: localProfile.avatarColour }
                      : undefined
                  }
                >
                  {avatarPhoto ? (
                    <img className="avatar-photo" src={avatarPhoto} alt="" />
                  ) : (
                    localInitials(user, localProfile)
                  )}
                </span>
                <span>{t("Switch profile")}</span>
                <Icon name="swap" size={14} />
              </button>
            )}
            <button
              type="button"
              className="icon-button"
              onClick={reload}
              disabled={loading || demo}
              title={t("Refresh")}
              aria-label={t("Refresh")}
            >
              <Icon name="refresh" size={17} />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={onOpenDaymap}
              title={t("Open Daymap in your browser")}
              aria-label={t("Open Daymap in your browser")}
            >
              <Icon name="external" size={17} />
            </button>
          </div>
        </header>

        {announceUpdate && <UpdateBanner updater={updater} />}

        {narrow && activityLabel && (
          <div className="phone-cache-slot">
            <div className="phone-cache-banner" role="status" aria-live="polite">
              <span className="spinner" />
              <span>{activityLabel}</span>
            </div>
          </div>
        )}

        {refreshProgress && !narrow && (
          <div className="obtaining-bar" role="status" aria-live="polite">
            <span className="spinner" />
            <span>
              {refreshProgress.total > 0
                ? t("Refreshing {done} of {total}", {
                    done: Math.min(refreshProgress.done + 1, refreshProgress.total),
                    total: refreshProgress.total,
                  })
                : t("Refreshing…")}
              {refreshProgress.label ? ` · ${refreshProgress.label}` : ""}
            </span>
          </div>
        )}

        {!refreshProgress && loading && dashboard && !demo && !narrow && (
          <div className="obtaining-bar" role="status" aria-live="polite">
            <span className="spinner" />
            <span>
              {narrow ? t("Refreshing…") : t("Obtaining the latest from Daymap…")}
            </span>
          </div>
        )}

        <main
          className={`page-scroll ${flush ? "flush" : ""}`}
          onTouchStart={(event) => {
            if (!narrow || loading || demo) return;
            if (event.currentTarget.scrollTop > 0) return;
            pullStart.current = event.touches[0].clientY;
          }}
          onTouchMove={(event) => {
            if (pullStart.current == null) return;
            const delta = event.touches[0].clientY - pullStart.current;
            setPull(delta > 0 ? Math.min(delta * 0.55, 84) : 0);
          }}
          onTouchEnd={() => {
            if (pullStart.current == null) return;
            pullStart.current = null;
            if (pull >= 52) reload();
            setPull(0);
          }}
        >
          {narrow && pull > 0 && (
            <div
              className="pull-indicator"
              style={{
                transform: `translate(-50%, ${Math.round(pull)}px)`,
                opacity: Math.min(1, pull / 52),
              }}
              aria-hidden="true"
            >
              <span className="spinner" />
            </div>
          )}
          {error && (
            <div className="error-banner" role="alert">
              <Icon name="warning" size={16} />
              <span>{error}</span>
              <button type="button" className="link-button" onClick={reload}>
                {t("Retry")}
              </button>
            </div>
          )}

          {!dashboard ? (
            <LoadingPanel />
          ) : section === "overview" ? (
            <Overview
              dashboard={dashboard}
              goTo={onSection}
              onOpen={openFromOverview}
              obtaining={loading}
              overdueSettings={overdueSettings}
              profile={localProfile}
              onOpenClass={demo ? undefined : openClass}
              headerActions={
                narrow ? (
                  <div className="phone-header-actions">
                    {demo && <span className="sample-pill">{t("SAMPLE DATA")}</span>}
                    {!demo && !guest ? (
                      <button
                        type="button"
                        className="phone-profile-button"
                        onClick={() => setSwitcherOpen(true)}
                        title={t("Switch profile")}
                        aria-label={t("Switch profile")}
                      >
                        <span
                          className="avatar phone-avatar"
                          style={
                            localProfile.avatarColour
                              ? { background: localProfile.avatarColour }
                              : undefined
                          }
                        >
                          {avatarPhoto ? (
                            <img className="avatar-photo" src={avatarPhoto} alt="" />
                          ) : (
                            localInitials(user, localProfile)
                          )}
                        </span>
                        <span className="phone-profile-swap" aria-hidden="true">
                          <Icon name="swap" size={10} strokeWidth={2.4} />
                        </span>
                      </button>
                    ) : (
                      <div
                        className="avatar phone-avatar"
                        style={
                          localProfile.avatarColour
                            ? { background: localProfile.avatarColour }
                            : undefined
                        }
                        title={accountName}
                      >
                        {avatarPhoto ? (
                          <img className="avatar-photo" src={avatarPhoto} alt="" />
                        ) : (
                          localInitials(user, localProfile)
                        )}
                      </div>
                    )}
                  </div>
                ) : undefined
              }
            />
          ) : section === "tasks" ? (
            <Tasks
              dashboard={dashboard}
              focus={overviewFocus}
              obtaining={loading}
              overdueSettings={overdueSettings}
              onOverdueSettingsChange={onOverdueSettingsChange}
              onOpenClass={demo ? undefined : openClass}
              profile={localProfile}
              onProfileChange={changeLocalProfile}
            />
          ) : section === "messages" ? (
            <Messages
              dashboard={dashboard}
              demo={demo}
              focus={overviewFocus}
              obtaining={loading}
              onMarkRead={onMarkMessageRead}
              onRefresh={reload}
              profile={localProfile}
              onProfileChange={changeLocalProfile}
              reloadToken={reloadToken}
            />
          ) : section === "notices" ? (
            <Notices dashboard={dashboard} demo={demo} obtaining={loading} />
          ) : section === "timetable" ? (
            <Timetable
              dashboard={dashboard}
              demo={demo}
              onOpenClass={demo ? undefined : openClass}
              profile={localProfile}
              onProfileChange={changeLocalProfile}
              reloadToken={reloadToken}
            />
          ) : (
            <Settings
              mode={section === "appearance" ? "appearance" : "settings"}
              onMode={onSection}
              user={user}
              demo={demo}
              refreshMinutes={refreshMinutes}
              onRefreshMinutesChange={onRefreshMinutesChange}
              onOpenDaymap={onOpenDaymap}
              onSignOut={onSignOut}
              onSwitchPortal={onSwitchPortal}
              updater={updater}
              tasks={dashboard?.tasks ?? []}
              overdueSettings={overdueSettings}
              onOverdueSettingsChange={onOverdueSettingsChange}
              overdueSettingsError={overdueSettingsError}
              localProfile={localProfile}
              onLocalProfileChange={changeLocalProfile}
              messages={dashboard?.messages ?? []}
              diary={dashboard?.diary ?? []}
              daymapPhoto={daymapPhoto}
              photoStatus={photoStatus}
              onRefreshPhoto={() => void loadDaymapPhoto(true)}
              guest={guest}
              accounts={accounts}
              onSwitchAccount={onSwitchAccount}
              onRemoveAccount={onRemoveAccount}
              onAddAccount={onAddAccount}
              onSignInAccount={onSignInAccount}
              onToggleBiometric={onToggleBiometric}
            />
          )}
        </main>
      </div>
      {updater.keychainNoticeOpen && <UpdateKeychainNotice updater={updater} />}
      {updater.visitNoticeOpen && <UpdateVisitNotice updater={updater} />}
      {classTarget && (
        <ClassPanel
          target={classTarget}
          tasks={dashboard?.tasks ?? []}
          overdueSettings={overdueSettings}
          profile={localProfile}
          onClose={() => setClassTarget(null)}
        />
      )}
      {switcherOpen && (
        <ProfileSwitcher
          portal="daymap"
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

function UpdateKeychainNotice({ updater }: { updater: UpdaterController }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) updater.cancelKeychainNotice();
      }}
    >
      <div
        className="modal-card confirm-modal update-keychain-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="keychain-notice-title"
      >
        <div className="modal-head">
          <div>
            <h2 id="keychain-notice-title">{t("Before you update")}</h2>
            <p>{t("macOS may ask for your login keychain password after Daymap restarts.")}</p>
          </div>
        </div>
        <div className="modal-body update-keychain-body">
          <p>
            {t("macOS uses this prompt to let Daymap read your saved session from the keychain. It is not asking for your Daymap password.")}
          </p>
          <p>
            <PlaceholderText
              text={t("When it appears, choose {always} — not {allow}. That lets Daymap restore your saved session after the update.")}
              values={{ always: t("Always Allow"), allow: t("Allow") }}
            />
          </p>
          <p className="muted">{t("You may need your Mac login password to confirm.")}</p>
        </div>
        <div className="modal-footer">
          <span />
          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={updater.cancelKeychainNotice}
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              className="primary-button update-install-button"
              onClick={() => void updater.confirmDownload()}
            >
              {t("Continue to download")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UpdateVisitNotice({ updater }: { updater: UpdaterController }) {
  const update = updater.available;
  if (!update) return null;
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) updater.cancelVisitNotice();
      }}
    >
      <div
        className="modal-card confirm-modal update-keychain-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-visit-title"
      >
        <div className="modal-head">
          <div>
            <h2 id="update-visit-title">
              {t("Daymap {version} is available", { version: update.version })}
            </h2>
            <p>{t("A newer build can be downloaded from the Daymap releases page.")}</p>
          </div>
        </div>
        <div className="modal-body update-keychain-body">
          <p>
            {t("Daymap can't install updates on this device itself. Open the release page in your browser to get the new build?")}
          </p>
          {updater.error && (
            <p className="settings-update-error" role="alert">
              {updater.error}
            </p>
          )}
        </div>
        <div className="modal-footer">
          <span />
          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => updater.cancelVisitNotice()}
            >
              {t("Not now")}
            </button>
            <button
              type="button"
              className="primary-button update-install-button"
              onClick={() => void updater.openDownloadPage()}
            >
              {t("Open release page")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UpdateBanner({ updater }: { updater: UpdaterController }) {
  const update = updater.available;
  if (!update || updater.dismissed) return null;

  const active = updater.downloading || updater.opening;
  const percent = updater.progress?.percent ?? null;
  const actionLabel = updater.opening
    ? t("Opening installer…")
    : updater.downloading
      ? percent === null
        ? t("Downloading…")
        : t("Downloading {percent}%", { percent })
      : update.downloadLabel;
  const help = installHint(updater.platform, Boolean(update.downloadName));

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span className="update-banner-icon">
        <Icon name="download" size={16} />
      </span>
      <div className="update-banner-copy">
        <strong>{t("Daymap {version} is available", { version: update.version })}</strong>
        {updater.error ? (
          <span className="update-banner-error">{updater.error}</span>
        ) : (
          <>
            <span>
              {updater.opening
                ? t("Opening the installer and quitting Daymap.")
                : updater.downloading
                  ? t("Downloading the installer to your Downloads folder.")
                  : updater.mobile
                    ? t("Open the release page to get the newest build.")
                    : t("Download the installer here.")}
            </span>
            <span className="update-banner-help">{help}</span>
          </>
        )}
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
      </div>
      <div className="update-banner-actions">
        <button
          type="button"
          className="primary-button update-install-button"
          onClick={() => updater.requestDownload()}
          disabled={active}
        >
          {actionLabel}
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={updater.dismiss}
          disabled={active}
          aria-label={t("Dismiss update")}
          title={t("Dismiss update")}
        >
          <Icon name="close" size={15} />
        </button>
      </div>
    </div>
  );
}

/// Fills `{name}` placeholders with bold pieces, so each language keeps its
/// own word order around the names of macOS buttons.
function PlaceholderText({
  text,
  values,
}: {
  text: string;
  values: Record<string, string>;
}) {
  return (
    <>
      {text.split(/(\{\w+\})/g).map((part, index) => {
        const name = /^\{(\w+)\}$/.exec(part)?.[1];
        if (name && values[name] !== undefined) {
          return <strong key={index}>{values[name]}</strong>;
        }
        return part;
      })}
    </>
  );
}

function LoadingPanel() {
  return (
    <div className="loading-panel">
      <span className="spinner large" />
      <strong>{t("Loading your Daymap…")}</strong>
      <span>{t("Tasks, lessons, messages and notices are on their way.")}</span>
    </div>
  );
}
