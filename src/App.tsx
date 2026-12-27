import { useCallback, useEffect, useState } from "react";
import { AppShell } from "./components/AppShell";
import { CanvasApp } from "./components/CanvasApp";
import { Login } from "./components/Login";
import { errorText, invoke, isTauri, listen, openExternal } from "./api";
import { createCanvasPreviewAccount } from "./canvasDemo";
import { createDemoDashboard } from "./demo";
import {
  canvasKey,
  EMPTY_ACCOUNTS,
  loadAccounts,
  removeCanvasAccount,
  removeDaymapAccount,
  setCanvasBiometric,
  setDaymapBiometric,
  switchCanvasAccount,
  switchDaymapAccount,
  type AccountsState,
} from "./accounts";
import { useUpdater } from "./updater";
import { t, useLanguage } from "./i18n";
import type {
  CanvasAccount,
  Dashboard,
  DaymapUser,
  OverdueSettings,
  Section,
} from "./types";

const EMPTY_OVERDUE: OverdueSettings = { mutedClasses: [], notOverdueTaskIds: [] };
// The portal that was on screen when the app last closed, so a phone or
// computer opens in the same mode instead of always starting in Daymap.
const ACTIVE_PORTAL_KEY = "daymap.activePortal";

export default function App() {
  // Subscribe to the interface language so every page below re-renders when it
  // changes.
  useLanguage();
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [user, setUser] = useState<DaymapUser | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [section, setSection] = useState<Section>("overview");
  const [refreshMinutes, setRefreshMinutes] = useState(() => {
    const saved = Number(localStorage.getItem("daymap.refreshMinutes") ?? "5");
    return [0, 1, 5, 15, 30].includes(saved) ? saved : 5;
  });
  // A Canvas account is a second, separate portal: its own session, its own
  // pages. Nothing here is merged into the Daymap dashboard.
  const [canvasAccount, setCanvasAccount] = useState<CanvasAccount | null>(null);
  const [canvasPreview, setCanvasPreview] = useState(false);
  // A preview opened from the setup screen has nothing behind it, so leaving it
  // has to return to setup instead of a portal that cannot load.
  const [canvasPreviewOnly, setCanvasPreviewOnly] = useState(false);
  // When both portals are connected, this says which one is on screen.
  const [activePortal, setActivePortal] = useState<"daymap" | "canvas">("daymap");
  // Saved accounts on both portals, plus whether either portal is a guest.
  const [accounts, setAccounts] = useState<AccountsState>(EMPTY_ACCOUNTS);
  // Set while adding another account, so the setup screen opens over the app.
  const [adding, setAdding] = useState<"daymap" | "canvas" | null>(null);
  // Set when a saved Canvas token is no longer accepted, so the setup screen
  // opens on Canvas pre-filled with the account's address to enter a new one.
  const [canvasTokenUpdate, setCanvasTokenUpdate] = useState<string | null>(null);
  // Set when signing in to an account shared from a paired device, so the
  // setup screen starts on the right portal with its address filled in.
  const [signInPrefill, setSignInPrefill] = useState<{
    daymapSchool?: string;
    canvasInstance?: string;
    name: string;
  } | null>(null);
  const showingCanvas = Boolean(canvasAccount && (!user || activePortal === "canvas"));
  const activeGuest = showingCanvas ? accounts.canvasGuest : accounts.daymapGuest;
  const [overdueSettings, setOverdueSettings] =
    useState<OverdueSettings>(EMPTY_OVERDUE);
  const [overdueSettingsError, setOverdueSettingsError] = useState<string | null>(null);
  const updater = useUpdater();

  const refreshAccounts = useCallback(async () => {
    if (!isTauri()) return;
    try {
      setAccounts(await loadAccounts());
    } catch {
      // The lists simply stay as they were.
    }
  }, []);

  useEffect(() => {
    if (!isTauri()) {
      // `?portal=canvas` opens the Canvas sample preview in a browser for
      // looking at the pages without a token; otherwise Daymap's sample data
      // opens as before.
      if (new URLSearchParams(window.location.search).get("portal") === "canvas") {
        setCanvasAccount(createCanvasPreviewAccount());
        setCanvasPreview(true);
        setCanvasPreviewOnly(true);
        setActivePortal("canvas");
      } else {
        const sample = createDemoDashboard();
        setUser(sample.user);
        setDashboard(sample);
        setDemo(true);
      }
      setBooting(false);
      return;
    }

    let disposed = false;
    const unlisteners: Array<() => void> = [];

    const setup = async () => {
      try {
        const stopSuccess = await listen<DaymapUser>("auth-success", (event) => {
          if (disposed) return;
          // Read the account list first so the screen knows whether this is a
          // guest before it mounts; a guest must never paint a saved profile.
          void refreshAccounts().then(() => {
            if (disposed) return;
            setUser(event.payload);
            setDashboard(null);
            setDemo(false);
            setSigningIn(false);
            setAuthStatus(null);
            setAuthError(null);
            setBootError(null);
            setError(null);
            setBooting(false);
            setAdding(null);
            setCanvasTokenUpdate(null);
            setSignInPrefill(null);
            setActivePortal("daymap");
          });
        });
        const stopError = await listen<string>("auth-error", (event) => {
          if (disposed) return;
          setAuthError(event.payload);
          setAuthStatus(null);
          setSigningIn(false);
        });
        const stopAccounts = await listen("pair-accounts-received", () => {
          if (disposed) return;
          void refreshAccounts();
        });
        if (disposed) {
          stopSuccess();
          stopError();
          stopAccounts();
          return;
        }
        unlisteners.push(stopSuccess, stopError, stopAccounts);

        const restored = await invoke<DaymapUser | null>("restore_session");
        if (disposed) return;
        if (restored) setUser(restored);
        // Canvas is restored regardless of the Daymap session, so both portals
        // can be connected at once and switched between in the sidebar.
        let canvas: CanvasAccount | null = null;
        try {
          canvas = await invoke<CanvasAccount | null>("canvas_restore");
        } catch (cause) {
          setAuthError(errorText(cause));
        }
        if (disposed) return;
        if (canvas) setCanvasAccount(canvas);
        // On a phone the sign-in page replaces the app screen, so a failure is
        // kept by the backend until the app is back and asks for it here.
        const authFailure = await invoke<string | null>("take_auth_error").catch(() => null);
        if (disposed) return;
        if (authFailure) setAuthError(authFailure);
        await refreshAccounts();
        if (disposed) return;
        const savedPortal = localStorage.getItem(ACTIVE_PORTAL_KEY);
        const preferredPortal: "daymap" | "canvas" =
          savedPortal === "canvas"
            ? canvas
              ? "canvas"
              : "daymap"
            : restored || !canvas
              ? "daymap"
              : "canvas";
        setActivePortal(preferredPortal);
        setBooting(false);
      } catch (cause) {
        if (disposed) return;
        setBootError(errorText(cause));
        setBooting(false);
      }
    };

    void setup();
    return () => {
      disposed = true;
      for (const unlisten of unlisteners) unlisten();
    };
  }, [refreshAccounts]);

  // Save the portal that is on screen. The boot effect above has already set
  // it from the saved value, so this only records real changes.
  useEffect(() => {
    if (booting || !isTauri() || (!user && !canvasAccount)) return;
    const shown =
      canvasAccount && (!user || activePortal === "canvas") ? "canvas" : "daymap";
    localStorage.setItem(ACTIVE_PORTAL_KEY, shown);
  }, [booting, activePortal, user, canvasAccount]);

  useEffect(() => {
    // A guest never reads the saved account's overdue rules.
    if (!isTauri() || demo || !user || activeGuest) {
      setOverdueSettings(EMPTY_OVERDUE);
      setOverdueSettingsError(null);
      return;
    }
    let cancelled = false;
    void invoke<OverdueSettings>("load_overdue_settings")
      .then((settings) => {
        if (cancelled) return;
        setOverdueSettings(settings);
        setOverdueSettingsError(null);
      })
      .catch((cause) => {
        if (!cancelled) setOverdueSettingsError(errorText(cause));
      });
    return () => {
      cancelled = true;
    };
  }, [user, demo, activeGuest]);

  const changeOverdueSettings = useCallback(
    (settings: OverdueSettings) => {
      setOverdueSettings(settings);
      setOverdueSettingsError(null);
      if (demo || !isTauri() || activeGuest) return;
      void invoke("save_overdue_settings", { settings }).catch((cause) => {
        setOverdueSettingsError(errorText(cause));
      });
    },
    [demo, activeGuest],
  );

  const refresh = useCallback(async () => {
    if (!isTauri() || demo) return;
    setLoading(true);
    setError(null);
    try {
      const data = await invoke<Dashboard>("load_dashboard");
      setDashboard(data);
      if (!data.offline) {
        // Keep a complete mailbox and student/parent index for offline use.
        void invoke("sync_mailbox").catch(() => {});
      }
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setLoading(false);
    }
  }, [demo]);

  // Paint the saved dashboard first, then let the refresh replace it with
  // current data so signing in doesn't sit on a blank screen.
  useEffect(() => {
    if (!user || demo || dashboard || !isTauri()) return;
    let cancelled = false;
    void invoke<Dashboard | null>("load_cached_dashboard")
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
  }, [user, demo, dashboard]);

  useEffect(() => {
    if (!user || demo) return;
    void refresh();
  }, [user, demo, refresh]);

  useEffect(() => {
    if (!user || demo || refreshMinutes <= 0) return;
    const timer = window.setInterval(() => void refresh(), refreshMinutes * 60_000);
    return () => window.clearInterval(timer);
  }, [user, demo, refresh, refreshMinutes]);

  const markMessageRead = useCallback((messageId: number) => {
    setDashboard((current) => {
      if (!current) return current;
      let changed = false;
      const messages = current.messages.map((message) => {
        if (message.id !== messageId || message.read) return message;
        changed = true;
        return { ...message, read: true };
      });
      return changed ? { ...current, messages } : current;
    });
  }, []);

  const changeRefreshMinutes = useCallback((minutes: number) => {
    setRefreshMinutes(minutes);
    localStorage.setItem("daymap.refreshMinutes", String(minutes));
  }, []);

  const signIn = async (school: string, guest = false) => {
    if (!isTauri()) return;
    setSigningIn(true);
    setAuthError(null);
    setBootError(null);
    setAuthStatus(t("Opening your school's Daymap sign-in…"));
    try {
      await invoke("begin_sign_in", { school, guest });
      await invoke("open_auth_window");
      setAuthStatus(t("Complete sign-in in the Daymap window."));
    } catch (cause) {
      setAuthError(errorText(cause));
      setAuthStatus(null);
      setSigningIn(false);
    }
  };

  const connectCanvas = async (instance: string, token: string, guest = false) => {
    if (!isTauri()) return;
    setSigningIn(true);
    setAuthError(null);
    setBootError(null);
    try {
      const account = await invoke<CanvasAccount>("canvas_connect", {
        instance,
        token,
        guest,
      });
      // Read the account list first so Canvas knows whether this is a guest
      // before it mounts and can keep the saved profile out of the screen.
      await refreshAccounts();
      setCanvasAccount(account);
      setCanvasPreview(false);
      setCanvasPreviewOnly(false);
      setActivePortal("canvas");
      setSigningIn(false);
      setAdding(null);
      setCanvasTokenUpdate(null);
      setSignInPrefill(null);
    } catch (cause) {
      setAuthError(errorText(cause));
      setSigningIn(false);
    }
  };

  const canvasSignOut = async () => {
    let next: CanvasAccount | null = null;
    if (isTauri() && !canvasPreview) {
      try {
        next = await invoke<CanvasAccount | null>("canvas_sign_out", {
          accountId: null,
        });
      } catch {
        // The local view still has to change if the keychain is unavailable.
      }
    }
    setCanvasPreview(false);
    setCanvasPreviewOnly(false);
    setCanvasTokenUpdate(null);
    setAuthError(null);
    if (next) {
      setCanvasAccount(next);
      setActivePortal("canvas");
    } else {
      setCanvasAccount(null);
      if (user) setActivePortal("daymap");
    }
    await refreshAccounts();
  };

  // The Canvas preview opens the real portal on invented data, so the pages can
  // be looked at and worked on without a token or a live account.
  const startCanvasPreview = () => {
    setCanvasPreviewOnly(canvasAccount == null);
    setCanvasAccount(createCanvasPreviewAccount());
    setCanvasPreview(true);
    setAuthError(null);
    setAuthStatus(null);
    setSigningIn(false);
  };

  const toggleCanvasPreview = () => {
    if (canvasPreview && canvasPreviewOnly) {
      setCanvasAccount(null);
      setCanvasPreview(false);
      setCanvasPreviewOnly(false);
      return;
    }
    setCanvasPreview((value) => !value);
  };

  const cancelSignIn = () => {
    if (isTauri()) void invoke("cancel_sign_in");
    setSigningIn(false);
    setAuthStatus(null);
  };

  const signOut = async () => {
    let next: DaymapUser | null = null;
    if (isTauri()) {
      try {
        next = await invoke<DaymapUser | null>("sign_out");
      } catch {
        // Local state still needs to be cleared if the keychain is unavailable.
      }
    }
    setDemo(false);
    setError(null);
    setAuthError(null);
    setAuthStatus(null);
    setSection("overview");
    if (next) {
      setUser(next);
      setDashboard(null);
      setActivePortal("daymap");
    } else {
      setUser(null);
      setDashboard(null);
    }
    await refreshAccounts();
  };

  const switchAccount = async (portal: "daymap" | "canvas", id: string) => {
    if (portal === "daymap") {
      const next = await switchDaymapAccount(id);
      setUser(next);
      setDashboard(null);
      setDemo(false);
      setSection("overview");
      setError(null);
      setAuthError(null);
      setDemo(false);
      setActivePortal("daymap");
    } else {
      const next = await switchCanvasAccount(id);
      setCanvasAccount(next);
      setCanvasPreview(false);
      setCanvasPreviewOnly(false);
      setAuthError(null);
      setActivePortal("canvas");
    }
    await refreshAccounts();
  };

  const removeAccount = async (portal: "daymap" | "canvas", id: string) => {
    if (portal === "daymap") {
      const wasActive = accounts.daymap.active === id;
      const next = await removeDaymapAccount(id);
      if (wasActive && !accounts.daymapGuest) {
        if (next) {
          setUser(next);
          setDashboard(null);
          setSection("overview");
          setActivePortal("daymap");
        } else {
          setUser(null);
          setDashboard(null);
        }
      }
    } else {
      const wasActive = accounts.canvas.active === id;
      const next = await removeCanvasAccount(id);
      if (wasActive && !accounts.canvasGuest) {
        setCanvasPreview(false);
        setCanvasPreviewOnly(false);
        if (next) {
          setCanvasAccount(next);
          setActivePortal("canvas");
        } else {
          setCanvasAccount(null);
          if (user) setActivePortal("daymap");
        }
      }
    }
    await refreshAccounts();
  };

  const toggleBiometric = async (
    portal: "daymap" | "canvas",
    id: string,
    enabled: boolean,
  ) => {
    if (portal === "daymap") await setDaymapBiometric(id, enabled);
    else await setCanvasBiometric(id, enabled);
    await refreshAccounts();
  };

  const addAccount = (portal: "daymap" | "canvas") => {
    setCanvasTokenUpdate(null);
    setSignInPrefill(null);
    setAdding(portal);
    setAuthError(null);
    setAuthStatus(null);
    setSigningIn(false);
  };

  // An account shared from a paired device has no sign-in here yet. Open the
  // normal setup form with its school or Canvas address already filled in.
  const signInAccount = (portal: "daymap" | "canvas", id: string) => {
    setCanvasTokenUpdate(null);
    setAuthError(null);
    setAuthStatus(null);
    setSigningIn(false);
    if (portal === "daymap") {
      const entry = accounts.daymap.accounts.find((item) => item.id === id);
      const school = id.includes(":") ? id.split(":")[0] : "";
      setSignInPrefill({
        daymapSchool: school && school !== "default" ? school : "",
        name: entry?.name || t("Daymap account"),
      });
      setAdding("daymap");
    } else {
      const entry = accounts.canvas.accounts.find((item) => canvasKey(item) === id);
      setSignInPrefill({
        canvasInstance: entry?.instance ?? "",
        name: entry?.name || t("Canvas account"),
      });
      setAdding("canvas");
    }
  };

  const updateCanvasToken = (instance: string) => {
    setAdding(null);
    setSignInPrefill(null);
    setCanvasTokenUpdate(instance);
    setAuthError(null);
    setAuthStatus(null);
    setSigningIn(false);
  };

  const startPreview = () => {
    const sample = createDemoDashboard();
    setUser(sample.user);
    setDashboard(sample);
    setDemo(true);
    setError(null);
    setBootError(null);
    setAuthError(null);
    setAuthStatus(null);
    setSigningIn(false);
    setSection("overview");
  };

  const exitPreview = () => {
    setDemo(false);
    setUser(null);
    setDashboard(null);
    setError(null);
    setSection("overview");
  };

  const openDaymap = () => {
    const code = (user?.schoolCode ?? "").toLowerCase();
    if (!code) return;
    void openExternal(`https://${code}.daymap.net/daymap/`);
  };

  if (booting) {
    return <BootScreen />;
  }

  // Adding another account opens the setup form in a full-screen sheet over
  // the app rather than replacing it. The page behind stays put, so the sheet
  // is visible straight away wherever Settings was scrolled to, and Back
  // returns to the same page instead of losing the section.
  let content;
  if (canvasAccount && (!user || activePortal === "canvas")) {
    content = (
      <CanvasApp
        account={canvasAccount}
        preview={canvasPreview}
        onPreviewToggle={toggleCanvasPreview}
        onSignOut={() => void canvasSignOut()}
        onSwitchPortal={user ? () => setActivePortal("daymap") : undefined}
        onUpdateCanvasToken={updateCanvasToken}
        shareUser={user && !demo ? user : null}
        guest={accounts.canvasGuest}
        updater={updater}
        overdueSettings={overdueSettings}
        overdueSettingsError={overdueSettingsError}
        onOverdueSettingsChange={changeOverdueSettings}
        accounts={accounts}
        onSwitchAccount={switchAccount}
        onRemoveAccount={removeAccount}
        onAddAccount={addAccount}
        onSignInAccount={signInAccount}
        onToggleBiometric={toggleBiometric}
      />
    );
  } else if (!user) {
    content = (
      <Login
        isDesktop={isTauri()}
        busy={signingIn}
        status={authStatus}
        error={authError ?? bootError}
        onSignIn={signIn}
        onCanvasSignIn={connectCanvas}
        onCanvasPreview={startCanvasPreview}
        onCancel={cancelSignIn}
        onPreview={startPreview}
      />
    );
  } else {
    content = (
      <AppShell
        user={user}
        dashboard={dashboard}
        section={section}
        onSection={setSection}
        loading={loading}
        error={error}
        demo={demo}
        onRefresh={() => void refresh()}
        onOpenDaymap={openDaymap}
        onSignOut={demo ? exitPreview : () => void signOut()}
        onMarkMessageRead={markMessageRead}
        refreshMinutes={refreshMinutes}
        onRefreshMinutesChange={changeRefreshMinutes}
        onSwitchPortal={canvasAccount ? () => setActivePortal("canvas") : undefined}
        guest={accounts.daymapGuest}
        updater={updater}
        overdueSettings={overdueSettings}
        overdueSettingsError={overdueSettingsError}
        onOverdueSettingsChange={changeOverdueSettings}
        accounts={accounts}
        onSwitchAccount={switchAccount}
        onRemoveAccount={removeAccount}
        onAddAccount={addAccount}
        onSignInAccount={signInAccount}
        onToggleBiometric={toggleBiometric}
        overlayOpen={adding !== null}
      />
    );
  }

  return (
    <>
      {content}
      {(adding || canvasTokenUpdate) && (
        <div
          className="login-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={adding ? t("Add an account") : t("Update Canvas token")}
        >
          <Login
            key={
              adding
                ? `${adding}:${signInPrefill?.name ?? ""}:${
                    signInPrefill?.daymapSchool ?? signInPrefill?.canvasInstance ?? ""
                  }`
                : `canvas-update:${canvasTokenUpdate ?? ""}`
            }
            isDesktop={isTauri()}
            busy={signingIn}
            status={authStatus}
            error={authError ?? bootError}
            onSignIn={signIn}
            onCanvasSignIn={connectCanvas}
            onCanvasPreview={() => {}}
            onCancel={cancelSignIn}
            onPreview={() => {}}
            initialProvider={adding ?? "canvas"}
            canvasUpdate={canvasTokenUpdate}
            schoolPrefill={signInPrefill?.daymapSchool ?? null}
            canvasPrefill={signInPrefill?.canvasInstance ?? null}
            signInFor={signInPrefill?.name ?? null}
            adding
            onBack={() => {
              setAdding(null);
              setSignInPrefill(null);
              setCanvasTokenUpdate(null);
              setAuthStatus(null);
              setAuthError(null);
              setSigningIn(false);
              if (isTauri()) void invoke("cancel_sign_in");
            }}
          />
        </div>
      )}
    </>
  );
}

function BootScreen() {
  return (
    <div className="boot-screen">
      <div className="brand-mark large">
        <span className="brand-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="boot-copy">
        <strong>Daymap</strong>
        <span>{t("Checking your session…")}</span>
      </div>
      <span className="spinner" />
    </div>
  );
}
