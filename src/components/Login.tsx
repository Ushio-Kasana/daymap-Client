import { useEffect, useRef, useState, type FormEvent } from "react";
import { openExternal } from "../api";
import { Icon, type IconName } from "../icons";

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
      setLocalError("Enter your school's code to continue.");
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
      setLocalError("Enter your university's Canvas address to connect as a guest.");
      addressRef.current?.focus();
      return;
    }
    const token = canvasToken.trim();
    if (!token) {
      setLocalError("Enter your Canvas access token to connect as a guest.");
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
      setLocalError("Enter your university's Canvas address.");
      addressRef.current?.focus();
      return;
    }
    const token = canvasToken.trim();
    if (!token) {
      setLocalError("Enter your Canvas access token.");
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
      setLocalError("Enter your university's Canvas address first.");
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
            <h1>School, without the tab hunting.</h1>
            <p>
              A fast desktop client for your school&apos;s portals. Daymap today, with a Canvas
              account alongside it.
            </p>
          </div>

          <div className="hero-features">
            <Feature icon="tasks" title="Assessment tasks" detail="Due dates, status and marks at a glance." />
            <Feature icon="timetable" title="Your timetable" detail="Today's lessons, rooms and attendance." />
            <Feature icon="notices" title="Notices" detail="School updates without the extra clicks." />
            <Feature icon="school" title="Windows, macOS and Linux" detail="One codebase, native system webviews." />
          </div>

          <div className="hero-footer">
            <Icon name="lock" size={13} />
            <span>Unofficial client · Your password stays on your school&apos;s login page.</span>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
                  <div className="login-form-wrap">
          {adding && onBack && (
            <button type="button" className="link-button provider-back" onClick={onBack}>
              <Icon name="left" size={14} />
              <span>{canvasUpdate ? "Cancel" : "Back"}</span>
            </button>
          )}
          {provider === null && (
            <>
              <div className="login-heading">
                <h2>Set up</h2>
                <p>Choose the portal this copy connects to.</p>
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
                    <span>Timetable, tasks, messages and notices from a school&apos;s Daymap.</span>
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
                    <span>A university&apos;s Canvas LMS, connected with an access token.</span>
                  </span>
                  <Icon name="right" size={15} className="provider-chevron" />
                </button>
              </div>

              <p className="login-privacy">
                The two are kept apart: their own sign-in, their own saved session on this
                computer. Setting up one never changes the other.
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
              <span>Portals</span>
            </button>
          )}

          {provider === "daymap" && (
            <>
              <div className="login-heading">
                <h2>Sign in</h2>
                <p>
                  {signInFor
                    ? `Sign in to add ${signInFor} on this device. It came from your paired device.`
                    : "Connect to your school's Daymap."}
                </p>
              </div>

              <form onSubmit={submitDaymap}>
                <label className="field-label" htmlFor="school-code">
                  School code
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
                  Your school&apos;s Daymap address — for example <code>school</code> for school.daymap.net.
                </p>

                <button className="primary-button" type="submit" disabled={!isDesktop || busy}>
                  {busy ? <span className="spinner light" /> : <Icon name="right" size={17} />}
                  <span>{busy ? "Connecting…" : "Continue with Daymap"}</span>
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
                      setLocalError("Enter your school's code to continue as a guest.");
                      schoolRef.current?.focus();
                      return;
                    }
                    setLocalError(null);
                    localStorage.setItem("daymap.lastSchool", code);
                    onSignIn(school, true);
                  }}
                >
                  <Icon name="user" size={16} />
                  <span>Continue as guest (this session only)</span>
                  <Icon name="right" size={15} className="preview-chevron" />
                </button>
              )}
            </>
          )}

          {provider === "canvas" && (
            <>
              <div className="login-heading">
                <h2>{canvasUpdate ? "Update Canvas token" : "Connect Canvas"}</h2>
                <p>
                  {canvasUpdate
                    ? "Canvas rejected the saved access token. Create a new token on your Canvas site and paste it here."
                    : signInFor
                      ? `Enter a new access token for ${signInFor} on this device. The account was shared from your paired device.`
                      : "Your university's Canvas address and an access token."}
                </p>
              </div>

              <form onSubmit={submitCanvas}>
                <label className="field-label" htmlFor="canvas-address">
                  Canvas address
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
                <p className="field-help">The address your university uses in a browser.</p>

                <label className="field-label spaced" htmlFor="canvas-token">
                  Access token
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
                    placeholder="Paste the token"
                  />
                </div>
                <button
                  type="button"
                  className="secondary-button canvas-site-button"
                  disabled={!isDesktop || busy}
                  onClick={openCanvasSite}
                >
                  <Icon name="external" size={14} />
                  <span>Open your Canvas site to create a token</span>
                </button>
                <ol className="canvas-token-steps">
                  <li>Sign in to your Canvas site.</li>
                  <li>
                    Open <strong>Account</strong> → <strong>Settings</strong>.
                  </li>
                  <li>
                    Choose <strong>New Access Token</strong>, give it a name, and create it.
                  </li>
                  <li>Copy the token, then paste it in the Access token box above.</li>
                </ol>
                <p className="field-help">
                  Some universities turn token creation off for students. The token replaces the
                  saved one for this account.
                </p>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={!isDesktop || busy || !canvasAddress.trim() || !canvasToken.trim()}
                >
                  {busy ? <span className="spinner light" /> : <Icon name="right" size={17} />}
                  <span>
                    {busy ? "Checking…" : canvasUpdate ? "Update token" : "Connect Canvas"}
                  </span>
                </button>
              </form>

              <p className="login-privacy">
                The token is kept in this computer&apos;s keychain in its own entry, separate from
                any Daymap session, and is only sent to the address above.
              </p>

              {!adding && (
                <>
                  <button
                    className="preview-button canvas-preview"
                    type="button"
                    onClick={onCanvasPreview}
                  >
                    <Icon name="sparkles" size={16} />
                    <span>Preview Canvas with sample data</span>
                    <Icon name="right" size={15} className="preview-chevron" />
                  </button>
                  <button
                    className="preview-button guest-button"
                    type="button"
                    disabled={!isDesktop || busy}
                    onClick={connectCanvasGuest}
                  >
                    <Icon name="user" size={16} />
                    <span>Connect as guest (this session only)</span>
                    <Icon name="right" size={15} className="preview-chevron" />
                  </button>
                </>
              )}
            </>
          )}

          {!isDesktop && (
            <div className="inline-note">
              <Icon name="info" size={14} />
              <span>Browser preview: sign-in is only available in the desktop build.</span>
            </div>
          )}

          {!adding && (
            <>
              <div className="divider-label">
                <span />
                <small>or</small>
                <span />
              </div>

              <button className="preview-button" type="button" onClick={onPreview}>
                <Icon name="sparkles" size={16} />
                <span>Preview Daymap with sample data</span>
                <Icon name="right" size={15} className="preview-chevron" />
              </button>
            </>
          )}

          {status && (
            <div className="status-line">
              <span className="spinner" />
              <span>{status}</span>
              <button type="button" className="link-button" onClick={onCancel}>
                Cancel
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
