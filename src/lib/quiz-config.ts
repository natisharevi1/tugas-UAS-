// Konfigurasi kuesioner: teks pertanyaan & label pilihan bisa diubah admin.
// Nilai (value) TIDAK boleh berubah karena dipakai oleh perhitungan AI dan database.

import rawQuiz from "../../data/quiz-questions.json";
import {
  CONCERN_LABELS,
  SENSITIVITY_LABELS,
  SKIN_TYPE_LABELS,
  TEXTURE_PREF_LABELS,
  formatRupiah,
  type Concern,
  type Sensitivity,
  type SkinType,
  type TexturePref,
} from "./labels";

export const QUIZ_KEYS = [
  "skin_type",
  "concerns",
  "sensitivity",
  "budget_max",
  "texture_pref",
  "prefer_fragrance_free",
  "had_irritation",
] as const;
export type QuizKey = (typeof QUIZ_KEYS)[number];

export type QuizOption = { value: string; label: string; hint?: string };
export type QuizQuestion = {
  key: QuizKey;
  step: number;
  title: string;
  help: string;
  options: QuizOption[];
};

/** Isi bawaan; dipakai bila database belum punya baris atau gagal dibaca. */
export const DEFAULT_QUIZ_QUESTIONS = rawQuiz as unknown as QuizQuestion[];

export const TOTAL_STEPS = DEFAULT_QUIZ_QUESTIONS.length;

/** Label cadangan (dipakai hasil/riwayat bila label dari admin tidak ditemukan). */
export function canonicalLabel(key: QuizKey, value: string | null | undefined): string {
  if (value === null || value === undefined) return "—";
  switch (key) {
    case "skin_type":
      return SKIN_TYPE_LABELS[value as SkinType] ?? value;
    case "concerns":
      return CONCERN_LABELS[value as Concern] ?? value;
    case "sensitivity":
      return SENSITIVITY_LABELS[value as Sensitivity] ?? value;
    case "texture_pref":
      return TEXTURE_PREF_LABELS[value as TexturePref] ?? value;
    case "budget_max":
      return value === "null" ? "Bebas" : `≤ ${formatRupiah(Number(value))}`;
    case "prefer_fragrance_free":
      return value === "true" ? "Wajib bebas parfum" : "Tidak apa-apa berparfum";
    case "had_irritation":
      return value === "true" ? "Pernah iritasi" : "Tidak pernah iritasi";
    default:
      return value;
  }
}

/** Label pilihan sesuai pengaturan admin, dengan cadangan label standar. */
export function quizLabel(
  questions: QuizQuestion[],
  key: QuizKey,
  value: string | null | undefined,
): string {
  if (value === null || value === undefined) return canonicalLabel(key, value);
  const question = questions.find((q) => q.key === key);
  const option = question?.options.find((o) => o.value === String(value));
  return option?.label ?? canonicalLabel(key, value);
}

export function optionsOf(
  questions: QuizQuestion[],
  key: QuizKey,
): QuizOption[] {
  return questions.find((q) => q.key === key)?.options ?? [];
}

export function questionOf(questions: QuizQuestion[], key: QuizKey): QuizQuestion | undefined {
  return questions.find((q) => q.key === key);
}

/** Samakan urutan langkah dengan QUIZ_KEYS; isi yang kosong dari bawaan. */
export function withDefaults(rows: QuizQuestion[]): QuizQuestion[] {
  return QUIZ_KEYS.map((key, index) => {
    const fallback = DEFAULT_QUIZ_QUESTIONS[index];
    const found = rows.find((row) => row.key === key);
    if (!found) return fallback;
    return {
      key,
      step: index + 1,
      title: found.title,
      help: found.help,
      options: found.options,
    };
  });
}

/** Nilai pilihan budget disimpan sebagai string ("150000" / "null"). */
export function budgetValueFromOption(value: string): number | null {
  return value === "null" ? null : Number(value);
}

export function budgetKeyOf(value: number | null): string {
  return value === null ? "null" : String(value);
}
