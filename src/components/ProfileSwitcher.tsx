import { useMemo, useState } from "react";
import { canvasKey, type AccountsState } from "../accounts";
import { errorText } from "../api";
import { Icon } from "../icons";
import { t, useLanguage } from "../i18n";

type Portal = "daymap" | "canvas";

interface ProfileSwitcherProps {
  /// The portal whose page is on screen right now.
  portal: Portal;
  accounts: AccountsState;
  onClose: () => void;
  onSwitchAccount: (portal: Portal, id: string) => Promise<void>;
  /// Opens the other portal without signing in again. Present when the other
  /// portal already has an open account.
  onSwitchPortal?: () => void;
  onAddAccount: (portal: Portal) => void;
  /// Open sign-in for an account shared from a paired device, with the
  /// portal address already filled in.
  onSignInAccount?: (portal: Portal, id: string) => void;
}

interface SwitcherRow {
  key: string;
  name: string;
  detail: string;
  active: boolean;
  needsSignIn: boolean;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/// A small sheet for swapping between saved accounts on either portal and
/// between Daymap and Canvas. It opens from the profile button in the top bar
/// on a computer and from the avatar on Overview on a phone.
export function ProfileSwitcher({
  portal,
  accounts,
  onClose,
  onSwitchAccount,
  onSwitchPortal,
  onAddAccount,
  onSignInAccount,
}: ProfileSwitcherProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const language = useLanguage();
  const groups = useMemo(
    () => [
      {
        portal: "daymap" as Portal,
        label: "Daymap",
        rows: accounts.daymap.accounts.map<SwitcherRow>((entry) => ({
          key: entry.id,
          name: entry.name,
          detail: entry.detail,
          active: entry.id === accounts.daymap.active,
          needsSignIn: entry.needsSignIn === true,
        })),
      },
      {
        portal: "canvas" as Portal,
        label: "Canvas",
        rows: accounts.canvas.accounts.map<SwitcherRow>((entry) => ({
          key: canvasKey(entry),
          name: entry.name,
          detail: t("{instance} · ID {id}", {
            instance: entry.instance,
            id: entry.userId,
          }),
          active: canvasKey(entry) === accounts.canvas.active,
          needsSignIn: entry.needsSignIn === true,
        })),
      },
    ],
    [accounts, language],
  );

  const switchTo = async (key: string, action: () => Promise<void> | void) => {
    if (busy !== null) return;
    setBusy(key);
    setError(null);
    try {
      await action();
      onClose();
    } catch (cause) {
      setError(errorText(cause));
      setBusy(null);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && busy === null) onClose();
      }}
    >
      <div
        className="modal-card confirm-modal profile-switcher"
        role="dialog"
        aria-modal="true"
        aria-label={t("Switch profile")}
      >
        <div className="modal-head">
          <div>
            <h2>{t("Switch profile")}</h2>
            <p>{t("Choose a saved account, or move between Daymap and Canvas.")}</p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={busy !== null}
            aria-label={t("Close")}
            title={t("Close")}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
        <div className="modal-body profile-switcher-body">
          <div className="profile-portal-row" role="group" aria-label={t("Portal")}>
            {(["daymap", "canvas"] as Portal[]).map((option) => {
              const current = option === portal;
              const label = option === "daymap" ? "Daymap" : "Canvas";
              const canOpen = current || Boolean(onSwitchPortal);
              return (
                <button
                  key={option}
                  type="button"
                  className={`profile-portal ${current ? "active" : ""}`}
                  disabled={current || busy !== null || !canOpen}
                  aria-pressed={current}
                  title={
                    current
                      ? t("{portal} is on screen", { portal: label })
                      : canOpen
                        ? t("Switch to {portal}", { portal: label })
                        : t("No open {portal} account", { portal: label })
                  }
                  onClick={() => {
                    if (current || !onSwitchPortal) return;
                    onSwitchPortal();
                    onClose();
                  }}
                >
                  <Icon name="book" size={14} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {groups.map((group) => (
            <div className="profile-group" key={group.portal}>
              <div className="profile-group-title">{group.label}</div>
              {group.rows.length === 0 ? (
                <p className="profile-empty">
                  {t("No saved {portal} accounts.", { portal: group.label })}
                </p>
              ) : (
                group.rows.map((row) => {
                  const shown = row.active && group.portal === portal;
                  const otherActive = row.active && group.portal !== portal;
                  const working = busy === row.key;
                  return (
                    <button
                      key={row.key}
                      type="button"
                      className={`profile-row ${shown ? "open" : ""} ${row.needsSignIn ? "needs-sign-in" : ""}`}
                      disabled={
                        shown ||
                        busy !== null ||
                        (row.needsSignIn && !onSignInAccount)
                      }
                      aria-current={shown ? "true" : undefined}
                      onClick={() => {
                        if (shown) return;
                        if (row.needsSignIn) {
                          onClose();
                          onSignInAccount?.(group.portal, row.key);
                          return;
                        }
                        if (otherActive && onSwitchPortal) {
                          onSwitchPortal();
                          onClose();
                          return;
                        }
                        void switchTo(row.key, () =>
                          onSwitchAccount(group.portal, row.key),
                        );
                      }}
                    >
                      <span className="profile-row-avatar" aria-hidden="true">
                        {initials(row.name)}
                      </span>
                      <span className="profile-row-copy">
                        <strong>{row.name}</strong>
                        <span>
                          {row.detail || group.label}
                          {row.needsSignIn ? ` · ${t("Sign in needed")}` : ""}
                        </span>
                      </span>
                      {shown ? (
                        <span className="pill signed-in">{t("OPEN")}</span>
                      ) : working ? (
                        <span className="spinner" />
                      ) : (
                        <span className="profile-row-action">
                          {row.needsSignIn ? t("Sign in") : otherActive ? t("Open") : t("Switch")}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
              <button
                type="button"
                className="secondary-button profile-add"
                disabled={busy !== null}
                onClick={() => {
                  onClose();
                  onAddAccount(group.portal);
                }}
              >
                <Icon name="plus" size={13} />
                <span>{t("Add {portal} account", { portal: group.label })}</span>
              </button>
            </div>
          ))}
          {error && (
            <p className="settings-update-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
