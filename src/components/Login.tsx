import { useEffect, useRef, useState, type FormEvent } from "react";
import { openExternal } from "../api";
import { Icon, type IconName } from "../icons";
import { t } from "../i18n";
import { LanguagePicker } from "./LanguagePicker";

type Provider = "daymap" | "canvas";

interface LoginProps {
  isDesktop: boolean;
  busy: boolean;
  status: string | null;
  error: string | null;
  /// `guest` signs in for this session only: nothing is saved on the device.
  onSignIn: (school: string, guest?: boolean) => void;
  onCanvasSignIn: (instance: string, token: string, guest?: boolean) => void;
  onCanvasPreview: () => void;
  onCancel: () => void;
  onPreview: () => void;
  /// Set when adding another account on top of the app already open.
  adding?: boolean;
  initialProvider?: Provider;
  onBack?: () => void;
  /// The saved Canvas address when the saved token was rejected. The screen
  /// then opens on Canvas, pre-filled, to enter a new token.
  canvasUpdate?: string | null;
  /// Pre-fill for an account shared from a paired device that is not signed in
  /// on this device yet.
  schoolPrefill?: string | null;
  canvasPrefill?: string | null;
  signInFor?: string | null;
}

/// The Canvas account settings page where a new access token is created.
function canvasSettingsUrl(raw: string): string | null {
  const address = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/, 1)[0];
  if (!address || !address.includes(".")) return null;
  return `https://${address}/profile/settings`;
}

export function Login({
  isDesktop,
  busy,
  status,
  error,
  onSignIn,
  onCanvasSignIn,
  onCanvasPreview,
  onCancel,
  onPreview,
  adding = false,
  initialProvider,
  onBack,
  canvasUpdate = null,
  schoolPrefill = null,
  canvasPrefill = null,
  signInFor = null,
}: LoginProps) {
  const [provider, setProvider] = useState<Provider | null>(initialProvider ?? null);
  const [school, setSchool] = useState(
    () => schoolPrefill ?? localStorage.getItem("daymap.lastSchool") ?? "",
  );
  const [canvasAddress, setCanvasAddress] = useState(
    () => canvasUpdate ?? canvasPrefill ?? localStorage.getItem("daymap.lastCanvas") ?? "",
  );
  const [canvasToken, setCanvasToken] = useState("");
  // A missing field is reported here instead of leaving a tap on a disabled
  // guest button with no reaction at all.
  const [localError, setLocalError] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const schoolRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const tokenRef = useRef<HTMLInputElement>(null);

  // iOS can leave the window scrolled from the keyboard or the page behind
  // this sheet. Start the sign-in screen at the top so it is fully on screen
  // as soon as it opens.
  useEffect(() => {
    pageRef.current?.scrollTo({ top: 0 });
    window.scrollTo(0, 0);
  }, [adding]);

  useEffect(() => {
    if (!localError && !error) return;
    errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [localError, error]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let keyboardOpen = false;
    const onResize = () => {
      const open = window.innerHeight - viewport.height > 120;
      if (!open && keyboardOpen) {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active.matches("input, textarea")) {
          active.blur();
        }
        window.scrollTo(0, 0);
      }
      keyboardOpen = open;
    };
    viewport.addEventListener("resize", onResize);
    return () => viewport.removeEventListener("resize", onResize);
  }, []);

  const submitDaymap = (event: FormEvent) => {
    event.preventDefault();
    if (!isDesktop || busy) return;
    const code = school.trim().toLowerCase();
    if (!code) {
      setLocalError(t("Enter your school's code to continue."));
      schoolRef.current?.focus();
      return;
    }
    setLocalError(null);
    localStorage.setItem("daymap.lastSchool", code);
    onSignIn(school, false);
  };

  const connectCanvasGuest = () => {
    if (!isDesktop || busy) return;
    const address = canvasAddress.trim();
    if (!address) {
      setLocalError(t("Enter your university's Canvas address to connect as a guest."));
      addressRef.current?.focus();
      return;
    }
    const token = canvasToken.trim();
    if (!token) {
      setLocalError(t("Enter your Canvas access token to connect as a guest."));
      tokenRef.current?.focus();
      return;
    }
    setLocalError(null);
    localStorage.setItem("daymap.lastCanvas", address);
    onCanvasSignIn(address, token, true);
  };

  const submitCanvas = (event: FormEvent) => {
    event.preventDefault();
    if (!isDesktop || busy) return;
    const address = canvasAddress.trim();
    if (!address) {
      setLocalError(t("Enter your university's Canvas address."));
      addressRef.current?.focus();
      return;
    }
    const token = canvasToken.trim();
    if (!token) {
      setLocalError(t("Enter your Canvas access token."));
      tokenRef.current?.focus();
      return;
    }
    setLocalError(null);
    localStorage.setItem("daymap.lastCanvas", address);
    onCanvasSignIn(address, token, false);
  };

  const openCanvasSite = () => {
    const url = canvasSettingsUrl(canvasAddress);
    if (!url) {
      setLocalError(t("Enter your university's Canvas address first."));
      addressRef.current?.focus();
      return;
    }
    setLocalError(null);
    void openExternal(url);
  };

  return (
    <div className="login-page" ref={pageRef}>
      <section className="login-hero">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-content">
          <div className="brand-lockup">
            <div className="brand-mark">
              <span className="brand-bars" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
            <span>Daymap</span>
          </div>

          <div className="hero-title-block">
            <h1>{t("School, without the tab hunting.")}</h1>
            <p>
              {t("A fast desktop client for your school's portals. Daymap today, with a Canvas account alongside it.")}
            </p>
          </div>

          <div className="hero-features">
            <Feature icon="tasks" title={t("Assessment tasks")} detail={t("Due dates, status and marks at a glance.")} />
            <Feature icon="timetable" title={t("Your timetable")} detail={t("Today's lessons, rooms and attendance.")} />
            <Feature icon="notices" title={t("Notices")} detail={t("School updates without the extra clicks.")} />
            <Feature icon="school" title={t("Windows, macOS and Linux")} detail={t("One codebase, native system webviews.")} />
          </div>

          <div className="hero-footer">
            <Icon name="lock" size={13} />
            <span>{t("Unofficial client · Your password stays on your school's login page.")}</span>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <LanguagePicker variant="login" />
          {adding && onBack && (
            <button type="button" className="link-button provider-back" onClick={onBack}>
              <Icon name="left" size={14} />
              <span>{canvasUpdate ? t("Cancel") : t("Back")}</span>
            </button>
          )}
          {provider === null && (
            <>
              <div className="login-heading">
                <h2>{t("Set up")}</h2>
                <p>{t("Choose the portal this copy connects to.")}</p>
              </div>

              <div className="provider-grid">
                <button
                  type="button"
                  className="provider-card"
                  onClick={() => {
                    setLocalError(null);
                    setProvider("daymap");
                  }}
                  disabled={!isDesktop}
                >
                  <span className="provider-icon">
                    <Icon name="school" size={17} />
                  </span>
                  <span className="provider-body">
                    <strong>Daymap</strong>
                    <span>{t("Timetable, tasks, messages and notices from a school's Daymap.")}</span>
                  </span>
                  <Icon name="right" size={15} className="provider-chevron" />
                </button>

                <button
                  type="button"
                  className="provider-card"
                  onClick={() => {
                    setLocalError(null);
                    setProvider("canvas");
                  }}
                >
                  <span className="provider-icon canvas">
                    <Icon name="book" size={17} />
                  </span>
                  <span className="provider-body">
                    <strong>Canvas</strong>
                    <span>{t("A university's Canvas LMS, connected with an access token.")}</span>
                  </span>
                  <Icon name="right" size={15} className="provider-chevron" />
                </button>
              </div>

              <p className="login-privacy">
                {t("The two are kept apart: their own sign-in, their own saved session on this computer. Setting up one never changes the other.")}
              </p>
            </>
          )}

          {provider !== null && !adding && (
            <button
              type="button"
              className="link-button provider-back"
              onClick={() => {
                setLocalError(null);
                setProvider(null);
              }}
            >
              <Icon name="left" size={14} />
              <span>{t("Portals")}</span>
            </button>
          )}

          {provider === "daymap" && (
            <>
              <div className="login-heading">
                <h2>{t("Sign in")}</h2>
                <p>
                  {signInFor
                    ? t("Sign in to add {name} on this device. It came from your paired device.", { name: signInFor })
                    : t("Connect to your school's Daymap.")}
                </p>
              </div>

              <form onSubmit={submitDaymap}>
                <label className="field-label" htmlFor="school-code">
                  {t("School code")}
                </label>
                <div className={`school-field ${!isDesktop ? "disabled" : ""}`}>
                  <span>daymap.net/</span>
                  <input
                    id="school-code"
                    ref={schoolRef}
                    autoFocus={isDesktop}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={school}
                    disabled={!isDesktop || busy}
                    onChange={(event) => {
                      setLocalError(null);
                      setSchool(event.target.value);
                    }}
                    placeholder="school"
                  />
                </div>
                <p className="field-help">
                  <ExampleText text={t("Your school's Daymap address — for example {example} for school.daymap.net.")} />
                </p>

                <button className="primary-button" type="submit" disabled={!isDesktop || busy}>
                  {busy ? <span className="spinner light" /> : <Icon name="right" size={17} />}
                  <span>{busy ? t("Connecting…") : t("Continue with Daymap")}</span>
                </button>
              </form>

              {!adding && (
                <button
                  type="button"
                  className="preview-button guest-button"
                  disabled={!isDesktop || busy}
                  onClick={() => {
                    if (!isDesktop || busy) return;
                    const code = school.trim().toLowerCase();
                    if (!code) {
                      setLocalError(t("Enter your school's code to continue as a guest."));
                      schoolRef.current?.focus();
                      return;
                    }
                    setLocalError(null);
                    localStorage.setItem("daymap.lastSchool", code);
                    onSignIn(school, true);
                  }}
                >
                  <Icon name="user" size={16} />
                  <span>{t("Continue as guest (this session only)")}</span>
                  <Icon name="right" size={15} className="preview-chevron" />
                </button>
              )}
            </>
          )}

          {provider === "canvas" && (
            <>
              <div className="login-heading">
                <h2>{canvasUpdate ? t("Update Canvas token") : t("Connect Canvas")}</h2>
                <p>
                  {canvasUpdate
                    ? t("Canvas rejected the saved access token. Create a new token on your Canvas site and paste it here.")
                    : signInFor
                      ? t("Enter a new access token for {name} on this device. The account was shared from your paired device.", { name: signInFor })
                      : t("Your university's Canvas address and an access token.")}
                </p>
              </div>

              <form onSubmit={submitCanvas}>
                <label className="field-label" htmlFor="canvas-address">
                  {t("Canvas address")}
                </label>
                <div className={`school-field ${!isDesktop ? "disabled" : ""}`}>
                  <span>https://</span>
                  <input
                    id="canvas-address"
                    ref={addressRef}
                    autoFocus={isDesktop}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={canvasAddress}
                    disabled={!isDesktop || busy}
                    onChange={(event) => {
                      setLocalError(null);
                      setCanvasAddress(event.target.value);
                    }}
                    placeholder="canvas.youruni.edu"
                  />
                </div>
                <p className="field-help">{t("The address your university uses in a browser.")}</p>

                <label className="field-label spaced" htmlFor="canvas-token">
                  {t("Access token")}
                </label>
                <div className={`school-field ${!isDesktop ? "disabled" : ""}`}>
                  <input
                    id="canvas-token"
                    ref={tokenRef}
                    type="password"
                    className="solo"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={canvasToken}
                    disabled={!isDesktop || busy}
                    onChange={(event) => {
                      setLocalError(null);
                      setCanvasToken(event.target.value);
                    }}
                    placeholder={t("Paste the token")}
                  />
                </div>
                <button
                  type="button"
                  className="secondary-button canvas-site-button"
                  disabled={!isDesktop || busy}
                  onClick={openCanvasSite}
                >
                  <Icon name="external" size={14} />
                  <span>{t("Open your Canvas site to create a token")}</span>
                </button>
                <ol className="canvas-token-steps">
                  <li>{t("Sign in to your Canvas site.")}</li>
                  <li>
                    <Highlighted text={t("Open **Account** → **Settings**.")} />
                  </li>
                  <li>
                    <Highlighted text={t("Choose **New Access Token**, give it a name, and create it.")} />
                  </li>
                  <li>{t("Copy the token, then paste it in the Access token box above.")}</li>
                </ol>
                <p className="field-help">
                  {t("Some universities turn token creation off for students. The token replaces the saved one for this account.")}
                </p>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={!isDesktop || busy || !canvasAddress.trim() || !canvasToken.trim()}
                >
                  {busy ? <span className="spinner light" /> : <Icon name="right" size={17} />}
                  <span>
                    {busy ? t("Checking…") : canvasUpdate ? t("Update token") : t("Connect Canvas")}
                  </span>
                </button>
              </form>

              <p className="login-privacy">
                {t("The token is kept in this computer's keychain in its own entry, separate from any Daymap session, and is only sent to the address above.")}
              </p>

              {!adding && (
                <>
                  <button
                    className="preview-button canvas-preview"
                    type="button"
                    onClick={onCanvasPreview}
                  >
                    <Icon name="sparkles" size={16} />
                    <span>{t("Preview Canvas with sample data")}</span>
                    <Icon name="right" size={15} className="preview-chevron" />
                  </button>
                  <button
                    className="preview-button guest-button"
                    type="button"
                    disabled={!isDesktop || busy}
                    onClick={connectCanvasGuest}
                  >
                    <Icon name="user" size={16} />
                    <span>{t("Connect as guest (this session only)")}</span>
                    <Icon name="right" size={15} className="preview-chevron" />
                  </button>
                </>
              )}
            </>
          )}

          {!isDesktop && (
            <div className="inline-note">
              <Icon name="info" size={14} />
              <span>{t("Browser preview: sign-in is only available in the desktop build.")}</span>
            </div>
          )}

          {!adding && (
            <>
              <div className="divider-label">
                <span />
                <small>{t("or")}</small>
                <span />
              </div>

              <button className="preview-button" type="button" onClick={onPreview}>
                <Icon name="sparkles" size={16} />
                <span>{t("Preview Daymap with sample data")}</span>
                <Icon name="right" size={15} className="preview-chevron" />
              </button>
            </>
          )}

          {status && (
            <div className="status-line">
              <span className="spinner" />
              <span>{status}</span>
              <button type="button" className="link-button" onClick={onCancel}>
                {t("Cancel")}
              </button>
            </div>
          )}

          {(localError ?? error) && (
            <div className="error-banner compact" role="alert" ref={errorRef}>
              <Icon name="warning" size={15} />
              <span>{localError ?? error}</span>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}

/// Shows an English help line that contains the `{example}` placeholder, with
/// the example school code styled as code.
function ExampleText({ text }: { text: string }) {
  const [before, after = ""] = text.split("{example}");
  return (
    <>
      {before}
      <code>school</code>
      {after}
    </>
  );
}

/// Shows a translated line where `**text**` marks a bold word or phrase.
function Highlighted({ text }: { text: string }) {
  const pieces = text.split(/(\*\*[^*]+\*\*)/g).filter((piece) => piece.length > 0);
  return (
    <>
      {pieces.map((piece, index) =>
        piece.startsWith("**") && piece.endsWith("**") ? (
          <strong key={index}>{piece.slice(2, -2)}</strong>
        ) : (
          <span key={index}>{piece}</span>
        ),
      )}
    </>
  );
}

function Feature({
  icon,
  title,
  detail,
}: {
  icon: IconName;
  title: string;
  detail: string;
}) {
  return (
    <div className="hero-feature">
      <span className="feature-icon">
        <Icon name={icon} size={15} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
    </div>
  );
}
