import rawQuiz from "../../data/quiz-questions.json";
import {
  CONCERNS,
  CONCERN_LABELS,
  NEEDS,
  NEED_LABELS,
  SENSITIVITIES,
  SENSITIVITY_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  TEXTURE_PREF_LABELS,
  TEXTURE_PREFS,
  type Concern,
  type Need,
  type Sensitivity,
  type SkinType,
  type TexturePref,
} from "./labels";
import type { AnswerMap, SkinProfile } from "./types";

export const QUIZ_DIMENSIONS = [
  "skin_type",
  "concern",
  "need",
  "sensitivity",
  "texture",
  "info",
] as const;
export type QuizDimension = (typeof QUIZ_DIMENSIONS)[number];

export const QUIZ_DIMENSION_LABELS: Record<QuizDimension, string> = {
  skin_type: "Jenis kulit",
  concern: "Permasalahan kulit",
  need: "Kebutuhan skincare",
  sensitivity: "Tingkat sensitivitas",
  texture: "Preferensi tekstur",
  info: "Informasi tambahan",
};

/** Nilai pilihan yang sah untuk tiap dimensi (info = bebas). */
export function allowedValues(dimension: QuizDimension): readonly string[] | null {
  if (dimension === "skin_type") return SKIN_TYPES;
  if (dimension === "concern") return [...CONCERNS, "none"];
  if (dimension === "need") return NEEDS;
  if (dimension === "sensitivity") return SENSITIVITIES;
  if (dimension === "texture") return TEXTURE_PREFS;
  return null;
}

export type QuizOption = {
  value: string;
  label: string;
  hint?: string;
  /** Tag opsional untuk aturan tambahan (mis. bebas parfum). */
  tags?: string[];
};

export type QuizQuestion = {
  key: string;
  step: number;
  title: string;
  help: string;
  type: "single" | "multi";
  dimension: QuizDimension;
  weight: number;
  max_select: number;
  options: QuizOption[];
  is_active: boolean;
};

export const DEFAULT_QUIZ_QUESTIONS = rawQuiz as unknown as QuizQuestion[];

export function questionOf(
  questions: QuizQuestion[],
  key: string,
): QuizQuestion | undefined {
  return questions.find((question) => question.key === key);
}

/** Nilai jawaban selalu dibaca sebagai array agar single/multi seragam. */
export function answerValues(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string" && value.length > 0) return [value];
  return [];
}

function globalLabel(value: string): string | null {
  if ((SKIN_TYPES as readonly string[]).includes(value)) {
    return SKIN_TYPE_LABELS[value as SkinType];
  }
  if ((CONCERNS as readonly string[]).includes(value)) {
    return CONCERN_LABELS[value as Concern];
  }
  if ((NEEDS as readonly string[]).includes(value)) {
    return NEED_LABELS[value as Need];
  }
  if ((SENSITIVITIES as readonly string[]).includes(value)) {
    return SENSITIVITY_LABELS[value as Sensitivity];
  }
  if ((TEXTURE_PREFS as readonly string[]).includes(value)) {
    return TEXTURE_PREF_LABELS[value as TexturePref];
  }
  return null;
}

export function canonicalLabel(key: string, value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "skin_type") return SKIN_TYPE_LABELS[value as SkinType] ?? value;
  if (key === "concerns" || key === "concern") return CONCERN_LABELS[value as Concern] ?? value;
  if (key === "need") return NEED_LABELS[value as Need] ?? value;
  if (key === "sensitivity") {
    return SENSITIVITY_LABELS[value as Sensitivity] ?? value;
  }
  if (key === "texture_pref" || key === "texture") {
    return TEXTURE_PREF_LABELS[value as TexturePref] ?? value;
  }
  return globalLabel(value) ?? value;
}

/** Label pilihan sesuai pengaturan admin, dengan cadangan label standar. */
export function quizLabel(
  questions: QuizQuestion[],
  key: string,
  value: string | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "—";
  const question = questions.find((item) => item.key === key);
  const option = question?.options.find((item) => item.value === String(value));
  return option?.label ?? canonicalLabel(key, value);
}

/** Label untuk nilai jawaban pada dimensi apa pun (dipakai halaman hasil/riwayat). */
export function labelForValue(
  questions: QuizQuestion[],
  value: string,
): string {
  for (const question of questions) {
    const option = question.options.find((item) => item.value === value);
    if (option) return option.label;
  }
  return canonicalLabel("", value);
}

function activeOf(questions: QuizQuestion[], dimension: QuizDimension): QuizQuestion[] {
  return questions.filter((question) => question.is_active && question.dimension === dimension);
}

function firstValue(answers: AnswerMap, questions: QuizQuestion[], dimension: QuizDimension): string | null {
  for (const question of activeOf(questions, dimension)) {
    const value = answerValues(answers[question.key])[0];
    if (value) return value;
  }
  return null;
}

function valuesOf(answers: AnswerMap, questions: QuizQuestion[], dimension: QuizDimension): string[] {
  const result: string[] = [];
  for (const question of activeOf(questions, dimension)) {
    for (const value of answerValues(answers[question.key])) {
      if (!result.includes(value)) result.push(value);
    }
  }
  return result;
}

/** Turunkan profil kulit dari jawaban dinamis (bukan dari key tertentu saja). */
export function deriveProfile(answers: AnswerMap, questions: QuizQuestion[]): SkinProfile {
  const skin = firstValue(answers, questions, "skin_type");
  const concerns = valuesOf(answers, questions, "concern").filter((value) => value !== "none") as Concern[];
  const need = firstValue(answers, questions, "need");
  const texture = firstValue(answers, questions, "texture");
  const sensitivityAnswer = firstValue(answers, questions, "sensitivity");

  // Jawaban sensitivitas dipakai bila ada. Untuk data lama (sebelum pertanyaan
  // sensitivitas dibuat), nilainya diturunkan dari jenis kulit agar tetap jalan.
  const sensitivity: Sensitivity | null =
    sensitivityAnswer && (SENSITIVITIES as readonly string[]).includes(sensitivityAnswer)
      ? (sensitivityAnswer as Sensitivity)
      : skin === "sensitive"
        ? "high"
        : skin === "dry"
          ? "medium"
          : skin
            ? "low"
            : null;

  return {
    skin_type: skin && (SKIN_TYPES as readonly string[]).includes(skin) ? (skin as SkinType) : null,
    concerns: concerns.filter((value) => (CONCERNS as readonly string[]).includes(value)),
    need: need && (NEEDS as readonly string[]).includes(need) ? (need as Need) : null,
    texture_pref:
      texture && (TEXTURE_PREFS as readonly string[]).includes(texture)
        ? (texture as TexturePref)
        : null,
    sensitivity,
  };
}

/** Bobot per dimensi diambil dari pengaturan admin; ada nilai cadangan. */
export function dimensionWeights(questions: QuizQuestion[]): Record<QuizDimension, number> {
  const weights: Record<QuizDimension, number> = {
    skin_type: 2,
    concern: 3,
    need: 3,
    sensitivity: 2,
    texture: 1,
    info: 0,
  };
  const counted = new Set<QuizDimension>();
  for (const question of questions) {
    if (!question.is_active) continue;
    if (question.dimension === "info") continue;
    if (counted.has(question.dimension)) {
      weights[question.dimension] += question.weight;
    } else {
      weights[question.dimension] = question.weight;
      counted.add(question.dimension);
    }
  }
  return weights;
}

/** Pastikan urutan langkah selalu 1..n dan tidak ada key duplikat. */
export function normalizeQuestions(rows: QuizQuestion[]): QuizQuestion[] {
  const seen = new Set<string>();
  const unique = rows.filter((row) => {
    if (!row.key || seen.has(row.key)) return false;
    seen.add(row.key);
    return true;
  });
  return unique.map((row, index) => ({ ...row, step: index + 1 }));
}

/** Total langkah aktif yang akan ditampilkan ke pengguna. */
export function activeQuestions(questions: QuizQuestion[]): QuizQuestion[] {
  return normalizeQuestions(questions.filter((question) => question.is_active));
}
