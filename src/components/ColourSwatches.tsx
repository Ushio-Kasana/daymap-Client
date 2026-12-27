import { useState } from "react";
import { PROFILE_COLOURS } from "../localProfile";
import { t } from "../i18n";

/// The fixed colour palette used for avatars and message senders, a custom
/// colour picker, and a "no colour" option that returns an empty string.
///
/// On a phone the palette would take the whole row and squeeze the name it
/// belongs to, so CSS shows a single colour button instead and reveals the
/// palette when it is opened. The desktop row is unchanged: the trigger stays
/// hidden and the palette wrapper is `display: contents`.
export function ColourSwatches({
  value,
  onPick,
  label,
}: {
  value: string;
  onPick: (colour: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const custom = value && !PROFILE_COLOURS.includes(value);
  return (
    <div className={`colour-swatches ${open ? "open" : ""}`}>
      <button
        type="button"
        className="colour-trigger"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        title={label}
      >
        <span
          className="colour-trigger-dot"
          style={value ? { background: value } : undefined}
          aria-hidden="true"
        />
        <span>{t("Colour")}</span>
        <span aria-hidden="true">▾</span>
      </button>
      <div className="colour-swatch-grid" role="group" aria-label={label}>
        {PROFILE_COLOURS.map((colour) => (
          <button
            key={colour}
            type="button"
            className={`colour-swatch ${value === colour ? "active" : ""}`}
            style={{ background: colour }}
            onClick={() => {
              onPick(colour);
              setOpen(false);
            }}
            aria-label={t("Colour {colour}", { colour })}
            aria-pressed={value === colour}
          />
        ))}
        <label
          className={`colour-swatch custom ${custom ? "active" : ""}`}
          style={custom ? { background: value } : undefined}
          title={t("Custom colour")}
        >
          <input
            type="color"
            value={value || PROFILE_COLOURS[0]}
            onChange={(event) => {
              onPick(event.target.value);
              setOpen(false);
            }}
            aria-label={t("Custom colour for {name}", { name: label })}
          />
        </label>
        <button
          type="button"
          className={`colour-swatch none ${value ? "" : "active"}`}
          onClick={() => {
            onPick("");
            setOpen(false);
          }}
          aria-label={t("No colour")}
          title={t("No colour")}
          aria-pressed={!value}
        />
      </div>
    </div>
  );
}
