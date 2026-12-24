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
  dryness: "Kulit kering",
  oiliness: "Minyak berlebih",
  aging: "Garis halus",
  dark_spots: "Noda gelap",
  redness: "Kemerahan",
  pores: "Pori-pori besar",
};

export const NEEDS = [
  "moisturizing",
  "brightening",
  "oil_control",
  "acne_care",
  "soothing",
  "protection",
] as const;
export type Need = (typeof NEEDS)[number];
export const NEED_LABELS: Record<Need, string> = {
  moisturizing: "Melembapkan",
  brightening: "Mencerahkan",
  oil_control: "Mengontrol minyak",
  acne_care: "Merawat kulit berjerawat",
  soothing: "Menenangkan kulit",
  protection: "Melindungi dari sinar UV",
};

export const SENSITIVITIES = ["low", "medium", "high"] as const;
export type Sensitivity = (typeof SENSITIVITIES)[number];
export const SENSITIVITY_LABELS: Record<Sensitivity, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

export const TEXTURE_PREFS = ["light", "gel", "cream", "rich", "any"] as const;
export type TexturePref = (typeof TEXTURE_PREFS)[number];
export const TEXTURE_PREF_LABELS: Record<TexturePref, string> = {
  light: "Ringan",
  gel: "Gel",
  cream: "Cream",
  rich: "Kaya",
  any: "Tidak ada preferensi",
};

export const TEXTURES = ["light", "gel", "cream", "rich"] as const;
export type Texture = (typeof TEXTURES)[number];
export const TEXTURE_LABELS: Record<Texture, string> = {
  light: "Ringan",
  gel: "Gel",
  cream: "Cream",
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

export const BRANDS = ["Emina"] as const;

/** Pilihan budget di kuesioner (dipakai bila admin menambah pertanyaan budget). */
export const BUDGET_OPTIONS: { value: number | null; label: string }[] = [
  { value: 50000, label: "≤ Rp50.000" },
  { value: 100000, label: "≤ Rp100.000" },
  { value: 200000, label: "≤ Rp200.000" },
  { value: null, label: "Bebas" },
];

export const MAX_CONCERNS = 3;

export function formatRupiah(value: number): string {
  return "Rp" + value.toLocaleString("id-ID");
}

export function formatTanggal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatTanggalPendek(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
