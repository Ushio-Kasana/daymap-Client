import { Icon } from "../icons";
import {
  LANGUAGES,
  getLanguage,
  setLanguage,
  t,
  useLanguage,
  type Language,
} from "../i18n";

/// Chooses the interface language. The choice is stored on this device, so it
/// applies to both portals and does not travel with a shared configuration.
export function LanguagePicker({ variant = "settings" }: { variant?: "settings" | "login" }) {
  const current = useLanguage();
  const select = (
    <select
      className={variant === "login" ? "language-select login-language-select" : "settings-select"}
      value={getLanguage()}
      aria-label={t("Language")}
      onChange={(event) => setLanguage(event.target.value as Language)}
    >
      {LANGUAGES.map((option) => (
        <option key={option.id} value={option.id} lang={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (variant === "login") {
    return (
      <div className="login-language-row">
        <span className="login-language-label">
          <Icon name="globe" size={15} />
          <span>{t("Language")}</span>
        </span>
        {select}
      </div>
    );
  }

  return (
    <section className="settings-card appearance-only">
      <div className="settings-card-title">
        <span>{t("Language")}</span>
        <span>{current.toUpperCase()}</span>
      </div>
      <div className="settings-row language-row">
        <div>
          <strong>{t("Language")}</strong>
          <span>{t("The language used for buttons, labels, dates and numbers.")}</span>
        </div>
        {select}
      </div>
      <div className="settings-note">
        <Icon name="info" size={13} />
        <span>{t("This choice is kept on this device.")}</span>
      </div>
    </section>
  );
}
