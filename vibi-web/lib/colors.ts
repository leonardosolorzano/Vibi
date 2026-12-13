export type ProjectColorPreset = {
  name: string;
  value: string;
};

export const DEFAULT_PROJECT_COLOR = "#315c46";

export const projectColorPresets: ProjectColorPreset[] = [
  { name: "Verde bosque", value: "#315c46" },
  { name: "Azul", value: "#2563eb" },
  { name: "Amarillo", value: "#eab308" },
  { name: "Rojo", value: "#dc2626" },
  { name: "Naranja", value: "#ea580c" },
  { name: "Violeta", value: "#7c3aed" },
  { name: "Rosa", value: "#db2777" },
  { name: "Jade", value: "#0d9488" },
  { name: "Grafito", value: "#475569" },
  { name: "Cacao", value: "#92400e" },
];

/** Returns a readable text/icon color for a given hex background. */
export function readableOn(hex: string): "#ffffff" | "#0b120e" {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16) || 0;
  const g = Number.parseInt(value.slice(2, 4), 16) || 0;
  const b = Number.parseInt(value.slice(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#0b120e" : "#ffffff";
}

/** Normalizes a `#rgb` or `#rrggbb` CSS color to lowercase `#rrggbb`. */
export function normalizeHex(value: string, fallback = DEFAULT_PROJECT_COLOR): string {
  const trimmed = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-f]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}
