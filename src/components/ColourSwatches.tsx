import { PROFILE_COLOURS } from "../localProfile";

/// The fixed colour palette used for avatars and message senders, a custom
/// colour picker, and a \"no colour\" option that returns an empty string.
export function ColourSwatches({
  value,
  onPick,
  label,
}: {
  value: string;
  onPick: (colour: string) => void;
  label: string;
}) {
  const custom = value && !PROFILE_COLOURS.includes(value);
  return (
    <div className="colour-swatches" role="group" aria-label={label}>
      {PROFILE_COLOURS.map((colour) => (
        <button
          key={colour}
          type="button"
          className={`colour-swatch ${value === colour ? "active" : ""}`}
          style={{ background: colour }}
          onClick={() => onPick(colour)}
          aria-label={`Colour ${colour}`}
          aria-pressed={value === colour}
        />
      ))}
      <label
        className={`colour-swatch custom ${custom ? "active" : ""}`}
        style={custom ? { background: value } : undefined}
        title="Custom colour"
      >
        <input
          type="color"
          value={value || PROFILE_COLOURS[0]}
          onChange={(event) => onPick(event.target.value)}
          aria-label={`Custom colour for ${label}`}
        />
      </label>
      <button
        type="button"
        className={`colour-swatch none ${value ? "" : "active"}`}
        onClick={() => onPick("")}
        aria-label="No colour"
        title="No colour"
        aria-pressed={!value}
      />
    </div>
  );
}
