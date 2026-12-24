// Peta nilai enum (database/kode) ke label Bahasa Indonesia untuk tampilan.

export const SKIN_TYPES = ["normal", "dry", "oily", "combination", "sensitive"] as const;
export type SkinType = (typeof SKIN_TYPES)[number];
export const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  normal: "Normal",
  dry: "Kering",
  oily: "Berminyak",
  combination: "Kombinasi",
  sensitive: "Sensitif",
};

export const CONCERNS = [
  "acne",
  "dullness",
  "dryness",
  "oiliness",
  "aging",
  "dark_spots",
  "redness",
  "pores",
] as const;
export type Concern = (typeof CONCERNS)[number];
export const CONCERN_LABELS: Record<Concern, string> = {
  acne: "Jerawat",
  dullness: "Kusam",
  dryness: "Kering/dehidrasi",
  oiliness: "Minyak berlebih",
  aging: "Garis halus/penuaan",
  dark_spots: "Noda gelap",
  redness: "Kemerahan",
  pores: "Pori-pori besar",
};

export const SENSITIVITIES = ["low", "medium", "high"] as const;
export type Sensitivity = (typeof SENSITIVITIES)[number];
export const SENSITIVITY_LABELS: Record<Sensitivity, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

export const TEXTURE_PREFS = ["light", "rich", "any"] as const;
export type TexturePref = (typeof TEXTURE_PREFS)[number];
export const TEXTURE_PREF_LABELS: Record<TexturePref, string> = {
  light: "Ringan",
  rich: "Kaya",
  any: "Apa saja",
};

export const TEXTURES = ["light", "rich"] as const;
export type Texture = (typeof TEXTURES)[number];
export const TEXTURE_LABELS: Record<Texture, string> = {
  light: "Ringan",
  rich: "Kaya",
};

export const CATEGORIES = [
  "cleanser",
  "toner",
  "serum",
  "moisturizer",
  "sunscreen",
  "treatment",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_LABELS: Record<Category, string> = {
  cleanser: "Pembersih",
  toner: "Toner",
  serum: "Serum",
  moisturizer: "Pelembap",
  sunscreen: "Tabir surya",
  treatment: "Perawatan",
};

export const BRANDS = [
  "L'Oréal Paris",
  "Garnier",
  "Vichy",
  "La Roche-Posay",
  "CeraVe",
] as const;

/** Pilihan budget di kuesioner. `null` berarti bebas (tanpa batas). */
export const BUDGET_OPTIONS: { value: number | null; label: string }[] = [
  { value: 150000, label: "≤ Rp150.000" },
  { value: 300000, label: "≤ Rp300.000" },
  { value: 500000, label: "≤ Rp500.000" },
  { value: null, label: "Bebas" },
];

export const MAX_CONCERNS = 3;

export function formatRupiah(value: number): string {
  return "Rp" + value.toLocaleString("id-ID");
}

export function formatTanggal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
