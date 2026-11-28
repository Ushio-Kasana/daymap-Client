export interface ThemeOption {
  id: string;
  name: string;
  /// The tile swatch's CSS `background-image`. Colour themes reuse the same
  /// gradient as the app surface.
  gradient: string;
  /// A solid colour under the gradient, used as the tile fallback.
  base: string;
  /// Three palette chips shown under the tile, brightest to darkest.
  swatches: string[];
  /// Colour themes paint the whole window with `gradient` through frosted
  /// panels. System, Light and Dark keep the plain CSS palette.
  colour: boolean;
}

/// Pastel surfaces, ordered as they appear in Appearance. The last one, Violet
/// hour, follows the Freebuff-inspired reference: sky blue over lavender into
/// a soft pink corner.
const VIOLET_GRADIENT =
  "radial-gradient(58% 78% at 6% 2%, #a7d3f9 0%, rgba(167, 211, 249, 0) 68%), radial-gradient(62% 82% at 40% 0%, #c6cdfb 0%, rgba(198, 205, 251, 0) 70%), radial-gradient(64% 88% at 98% 18%, #d4c0f9 0%, rgba(212, 192, 249, 0) 72%), radial-gradient(58% 74% at 82% 100%, #f7bfe0 0%, rgba(247, 191, 224, 0) 74%), radial-gradient(64% 80% at 10% 92%, #b9d1fb 0%, rgba(185, 209, 251, 0) 72%), linear-gradient(148deg, #dce9fb 0%, #e4dffa 46%, #f8dcee 100%)";

/// "Advanced" is stored as this id but is edited through `customTheme` rather
/// than listed at the end of `THEME_OPTIONS`, which only holds presets.
export const CUSTOM_THEME_ID = "custom";

/// Tile previews for the three plain themes, which have no gradient surface.
export const BASIC_THEME_PREVIEWS: Record<string, string> = {
  "": "linear-gradient(135deg, #f2f4f9 0 50%, #111318 50% 100%)",
  light: "linear-gradient(135deg, #f6f6f7, #ffffff 55%, #6d5bd0)",
  dark: "linear-gradient(135deg, #0a0a0b, #202024 55%, #8b7cf6)",
};

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "",
    name: "System",
    gradient: "",
    base: "#f2f4f9",
    swatches: ["#f2f4f9", "#111318", "#2e66de"],
    colour: false,
  },
  {
    id: "light",
    name: "Light",
    gradient: "",
    base: "#f6f6f7",
    swatches: ["#f6f6f7", "#18181b", "#6d5bd0"],
    colour: false,
  },
  {
    id: "dark",
    name: "Dark",
    gradient: "",
    base: "#0a0a0b",
    swatches: ["#0a0a0b", "#f5f5f6", "#8b7cf6"],
    colour: false,
  },
  {
    id: "blue",
    name: "Blue",
    gradient:
      "radial-gradient(60% 80% at 8% 4%, #a9d3fb 0%, rgba(169, 211, 251, 0) 68%), radial-gradient(60% 80% at 92% 22%, #c2e2ff 0%, rgba(194, 226, 255, 0) 70%), radial-gradient(62% 78% at 72% 100%, #cfdffd 0%, rgba(207, 223, 253, 0) 72%), linear-gradient(150deg, #dcebfb 0%, #cadef8 52%, #e8f0fd 100%)",
    base: "#dbe9fb",
    swatches: ["#dcebfb", "#3568c9", "#16243f"],
    colour: true,
  },
  {
    id: "cyan",
    name: "Cyan",
    gradient:
      "radial-gradient(58% 78% at 6% 4%, #a9edf3 0%, rgba(169, 237, 243, 0) 68%), radial-gradient(62% 82% at 94% 26%, #b9f2e8 0%, rgba(185, 242, 232, 0) 70%), radial-gradient(60% 76% at 64% 100%, #c6e9f7 0%, rgba(198, 233, 247, 0) 72%), linear-gradient(150deg, #d9f3f6 0%, #cdeef0 50%, #e6f9f4 100%)",
    base: "#d7f1f3",
    swatches: ["#d9f3f6", "#0f7d8a", "#103038"],
    colour: true,
  },
  {
    id: "pink",
    name: "Pink",
    gradient:
      "radial-gradient(58% 78% at 6% 4%, #fbc6dd 0%, rgba(251, 198, 221, 0) 68%), radial-gradient(60% 82% at 92% 18%, #f8cfea 0%, rgba(248, 207, 234, 0) 70%), radial-gradient(58% 74% at 44% 100%, #f9dbe4 0%, rgba(249, 219, 228, 0) 72%), linear-gradient(150deg, #fbe0ec 0%, #f8d9e8 48%, #fdeef2 100%)",
    base: "#fbe1ec",
    swatches: ["#fbe0ec", "#bd4a83", "#3a1e2b"],
    colour: true,
  },
  {
    id: "purple",
    name: "Purple",
    gradient:
      "radial-gradient(58% 78% at 8% 2%, #d3bdfa 0%, rgba(211, 189, 250, 0) 68%), radial-gradient(62% 82% at 92% 22%, #e2c4f6 0%, rgba(226, 196, 246, 0) 70%), radial-gradient(58% 76% at 40% 100%, #c9c8fb 0%, rgba(201, 200, 251, 0) 72%), linear-gradient(150deg, #e2d8fb 0%, #d8cbf7 48%, #efe2fa 100%)",
    base: "#dfd6fa",
    swatches: ["#e2d8fb", "#7343b8", "#291d40"],
    colour: true,
  },
  {
    id: "teal",
    name: "Teal",
    gradient:
      "radial-gradient(58% 78% at 6% 4%, #a8ecdd 0%, rgba(168, 236, 221, 0) 68%), radial-gradient(62% 82% at 94% 24%, #bdeee9 0%, rgba(189, 238, 233, 0) 70%), radial-gradient(58% 76% at 52% 100%, #c9eced 0%, rgba(201, 236, 237, 0) 72%), linear-gradient(150deg, #d5f2ea 0%, #c9eee7 50%, #e6f7f1 100%)",
    base: "#d2f0e8",
    swatches: ["#d5f2ea", "#14796a", "#12322b"],
    colour: true,
  },
  {
    id: "green",
    name: "Green",
    gradient:
      "radial-gradient(58% 78% at 6% 4%, #c3ecc2 0%, rgba(195, 236, 194, 0) 68%), radial-gradient(60% 80% at 92% 20%, #d9f0bc 0%, rgba(217, 240, 188, 0) 70%), radial-gradient(58% 76% at 48% 100%, #cfeacb 0%, rgba(207, 234, 203, 0) 72%), linear-gradient(150deg, #ddf2d6 0%, #d3eecb 50%, #eef7e2 100%)",
    base: "#dcf0d4",
    swatches: ["#ddf2d6", "#3d7f45", "#1a2e1a"],
    colour: true,
  },
  {
    id: "violet",
    name: "Violet hour",
    gradient: VIOLET_GRADIENT,
    base: "#e7e4f8",
    swatches: ["#eceaf5", "#7560ae", "#2e2842"],
    colour: true,
  },
];

export interface BackgroundOption {
  id: string;
  name: string;
  preview: string;
}

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  {
    id: "aurora",
    name: "Aurora",
    preview: "linear-gradient(135deg, #0f2027, #203a43 45%, #2c5364)",
  },
  {
    id: "sunset",
    name: "Sunset",
    preview: "linear-gradient(135deg, #2b1055, #7597de 55%, #ffb26b)",
  },
  {
    id: "ocean",
    name: "Deep water",
    preview: "linear-gradient(135deg, #021b33, #0a4f6e 55%, #24a3a3)",
  },
  {
    id: "forest",
    name: "Canopy",
    preview: "linear-gradient(135deg, #0b1d16, #1f4a35 55%, #7aa86b)",
  },
  {
    id: "mesh",
    name: "Mesh",
    preview:
      "radial-gradient(circle at 20% 20%, #3b2a6b, transparent 55%), radial-gradient(circle at 80% 30%, #14515f, transparent 50%), radial-gradient(circle at 50% 85%, #5c2b40, transparent 55%), #0d1017",
  },
  {
    id: "violet",
    name: "Violet hour",
    preview: VIOLET_GRADIENT,
  },
];

/// A user-built gradient surface: two to five colours, each with a place on
/// screen, plus a direction and a blur that softens the joins.
export interface CustomThemeColour {
  colour: string;
  /// 0–100 along the gradient's direction.
  position: number;
}

export interface CustomTheme {
  colours: CustomThemeColour[];
  /// Degrees, 0–360. 0 runs bottom-to-top, 90 left-to-right.
  angle: number;
  /// Softening in pixels, 0–50.
  blur: number;
}

export const CUSTOM_THEME_MIN_COLOURS = 2;
export const CUSTOM_THEME_MAX_COLOURS = 5;

export const CUSTOM_THEME_DEFAULTS: CustomTheme = {
  colours: [
    { colour: "#9fd4f6", position: 0 },
    { colour: "#b9b3f4", position: 50 },
    { colour: "#f3bfdd", position: 100 },
  ],
  angle: 135,
  blur: 24,
};

const BASIC_THEME_IDS = new Set(["", "light", "dark"]);
const THEME_IDS = new Set([
  ...THEME_OPTIONS.map((option) => option.id),
  CUSTOM_THEME_ID,
]);
const BACKGROUND_IDS = new Set(BACKGROUND_OPTIONS.map((option) => option.id));

/// Backgrounds are pictures or gradients behind plain Light/Dark surfaces, so
/// a colour theme cannot be combined with one.
export function isBasicTheme(value: string): boolean {
  return BASIC_THEME_IDS.has(value);
}

export function isTheme(value: unknown): value is string {
  return (
    typeof value === "string" &&
    (THEME_IDS.has(value) || value.startsWith(`${CUSTOM_THEME_ID}:`))
  );
}

/// A saved gradient's theme id, e.g. `custom:abc123`.
export function gradientThemeId(id: string): string {
  return `${CUSTOM_THEME_ID}:${id}`;
}

export function isGradientTheme(theme: string): boolean {
  return theme === CUSTOM_THEME_ID || theme.startsWith(`${CUSTOM_THEME_ID}:`);
}

export function gradientPresetId(theme: string): string | null {
  return theme.startsWith(`${CUSTOM_THEME_ID}:`)
    ? theme.slice(CUSTOM_THEME_ID.length + 1)
    : null;
}

/// The gradient the current theme is painting: the working advanced gradient
/// for `custom`, or the saved gradient a `custom:<id>` tile points at.
export function activeGradient(
  theme: string,
  customTheme: CustomTheme,
  presets: Array<{ id: string; theme: CustomTheme }>,
): CustomTheme {
  const presetId = gradientPresetId(theme);
  if (presetId) {
    const preset = presets.find((item) => item.id === presetId);
    if (preset) return preset.theme;
  }
  return customTheme;
}

/// A copy that can be edited without touching the original. Profiles are
/// seeded from the shared defaults, so they must not share their arrays.
export function cloneCustomTheme(theme: CustomTheme): CustomTheme {
  return {
    colours: theme.colours.map((stop) => ({ ...stop })),
    angle: theme.angle,
    blur: theme.blur,
  };
}

export function isBackground(value: unknown): value is string {
  return typeof value === "string" && BACKGROUND_IDS.has(value);
}

export function themeName(theme: string): string {
  if (theme === CUSTOM_THEME_ID) return "Advanced";
  return THEME_OPTIONS.find((option) => option.id === theme)?.name ?? "System";
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((part) => part + part)
          .join("")
      : value;
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function channelToLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const [red, green, blue] = hexToRgb(hex);
  return (
    0.2126 * channelToLinear(red) +
    0.7152 * channelToLinear(green) +
    0.0722 * channelToLinear(blue)
  );
}

function rgbToHsl(hex: string): [number, number, number] {
  const [red, green, blue] = hexToRgb(hex).map((channel) => channel / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  if (delta === 0) return [0, 0, lightness];
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let hue = 0;
  if (max === red) hue = ((green - blue) / delta + (green < blue ? 6 : 0)) / 6;
  else if (max === green) hue = ((blue - red) / delta + 2) / 6;
  else hue = ((red - green) / delta + 4) / 6;
  return [hue, saturation, lightness];
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const channel = (offset: number) => {
    const k = (offset + hue * 12) % 12;
    const amount =
      saturation *
      Math.min(lightness, 1 - lightness) *
      Math.max(-1, Math.min(k - 3, 9 - k, 1));
    const value = lightness - amount;
    return Math.round(Math.min(1, Math.max(0, value)) * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/// A custom gradient is dark or light depending on its colours, so the panels
/// and text can stay readable whatever the user picks.
export function customThemeSurface(theme: CustomTheme): "light" | "dark" {
  const colours = theme.colours.length
    ? theme.colours
    : CUSTOM_THEME_DEFAULTS.colours;
  const average =
    colours.reduce((sum, stop) => sum + luminance(stop.colour), 0) /
    colours.length;
  return average < 0.4 ? "dark" : "light";
}

/// The accent follows the user's own colours so an advanced theme does not
/// clash with the built-in violet accent.
export function customThemeAccent(
  theme: CustomTheme,
  surface: "light" | "dark",
): string {
  const colours = theme.colours.length
    ? theme.colours
    : CUSTOM_THEME_DEFAULTS.colours;
  const pick = colours[Math.min(1, colours.length - 1)];
  const [hue, saturation] = rgbToHsl(pick.colour);
  // Keep the accent related to the gradient without turning pastels into a
  // vivid colour that clashes with the frosted panels.
  return hslToHex(
    hue,
    Math.min(Math.max(saturation, 0.34), 0.48),
    surface === "dark" ? 0.66 : 0.48,
  );
}

export function customThemeBase(theme: CustomTheme): string {
  return theme.colours[0]?.colour ?? CUSTOM_THEME_DEFAULTS.colours[0].colour;
}

/// Builds the CSS `background-image` for an advanced theme. Each colour is a
/// soft blob placed along the gradient's direction, and the direction itself
/// rotates those blobs, so the angle slider visibly changes the blend. The
/// blur is applied by the surface layer, not here.
export function customThemeGradient(theme: CustomTheme): string {
  const colours = theme.colours.length
    ? theme.colours
    : CUSTOM_THEME_DEFAULTS.colours;
  const angle = ((theme.angle % 360) + 360) % 360;
  const radians = (angle * Math.PI) / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  const sorted = [...colours].sort((left, right) => left.position - right.position);
  // The blur slider softens the blobs themselves, not just the pixels: at 0
  // each colour keeps a crisp edge, at 50 they fade into one another. Blurring
  // a set of already-soft radial gradients did nothing visible.
  const feather = Math.round(58 + clamp(theme.blur, 0, 50) * 0.42);
  const blobs = sorted.map((stop, index) => {
    const offset = (clamp(stop.position, 0, 100) - 50) * 0.92;
    const x = clamp(50 + dx * offset, -12, 112);
    const y = clamp(50 + dy * offset, -12, 112);
    const radius = 58 + (index % 3) * 8;
    return `radial-gradient(${radius}% ${radius}% at ${x.toFixed(1)}% ${y.toFixed(1)}%, ${stop.colour} 0%, ${stop.colour}00 ${feather}%)`;
  });
  const sweep = sorted.map((stop) => stop.colour).join(", ");
  return `${blobs.join(", ")}, linear-gradient(${angle}deg, ${sweep})`;
}
