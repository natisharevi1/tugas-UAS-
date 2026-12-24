// ============================================================================
// MESIN REKOMENDASI (FITUR AI)
// Content-based recommendation dengan cosine similarity berbobot.
// Fungsi murni: tidak menyentuh database / jaringan, sehingga bisa dipakai
// oleh API (src/app/api/assessments) DAN skrip evaluasi (scripts/eval-*.ts).
// ============================================================================

import {
  CONCERNS,
  CONCERN_LABELS,
  SKIN_TYPE_LABELS,
  type Concern,
} from "./labels";
import type { Product, QuizAnswers, RecommendationResult } from "./types";

/** Bobot tiap dimensi vektor. Ditetapkan dari penalaran domain SEBELUM evaluasi. */
export const WEIGHTS = {
  concern: 3, // 8 dimensi keluhan
  alcoholFree: 1.5, // 1 dimensi: produk bebas alkohol
  lightTexture: 1, // 1 dimensi: produk bertekstur ringan
} as const;

/** Urutan dimensi vektor: 8 keluhan + bebas alkohol + tekstur ringan = 10 dimensi. */
export const VECTOR_LENGTH = CONCERNS.length + 2;

export function needsFragranceFree(quiz: QuizAnswers): boolean {
  return quiz.prefer_fragrance_free || quiz.sensitivity !== "low" || quiz.had_irritation;
}

export function needsAlcoholFree(quiz: QuizAnswers): boolean {
  return quiz.sensitivity === "high" || quiz.had_irritation;
}

export function wantsLightTexture(quiz: QuizAnswers): boolean {
  return quiz.texture_pref === "light";
}

/**
 * Filter wajib (aturan aman): produk harus aktif, harganya <= budget,
 * jenis kulitnya cocok, dan bebas parfum bila pengguna membutuhkannya.
 */
export function passesHardFilter(product: Product, quiz: QuizAnswers): boolean {
  if (!product.is_active) return false;
  if (quiz.budget_max !== null && product.price > quiz.budget_max) return false;
  if (!product.skin_types.includes(quiz.skin_type)) return false;
  if (needsFragranceFree(quiz) && !product.fragrance_free) return false;
  return true;
}

/** Vektor preferensi pengguna (10 angka 0/1). */
export function buildUserVector(quiz: QuizAnswers): number[] {
  const vector = new Array<number>(VECTOR_LENGTH).fill(0);
  CONCERNS.forEach((concern, index) => {
    if (quiz.concerns.includes(concern)) vector[index] = 1;
  });
  vector[CONCERNS.length] = needsAlcoholFree(quiz) ? 1 : 0;
  vector[CONCERNS.length + 1] = wantsLightTexture(quiz) ? 1 : 0;
  return vector;
}

/** Vektor atribut produk (10 angka 0/1). */
export function buildProductVector(product: Product): number[] {
  const vector = new Array<number>(VECTOR_LENGTH).fill(0);
  CONCERNS.forEach((concern, index) => {
    if (product.concerns.includes(concern)) vector[index] = 1;
  });
  vector[CONCERNS.length] = product.alcohol_free ? 1 : 0;
  vector[CONCERNS.length + 1] = product.texture === "light" ? 1 : 0;
  return vector;
}

function weightAt(index: number): number {
  if (index < CONCERNS.length) return WEIGHTS.concern;
  if (index === CONCERNS.length) return WEIGHTS.alcoholFree;
  return WEIGHTS.lightTexture;
}

/**
 * Cosine similarity berbobot:
 *   cos(U,P) = Σ(w·U·P) / ( √(Σ(w·U²)) × √(Σ(w·P²)) )
 * Hasil selalu di rentang 0..1 karena semua nilai vektor 0/1 dan bobot positif.
 */
export function weightedCosine(userVector: number[], productVector: number[]): number {
  let dot = 0;
  let normUser = 0;
  let normProduct = 0;
  for (let i = 0; i < VECTOR_LENGTH; i++) {
    const weight = weightAt(i);
    const u = userVector[i] ?? 0;
    const p = productVector[i] ?? 0;
    dot += weight * u * p;
    normUser += weight * u * u;
    normProduct += weight * p * p;
  }
  if (normUser === 0 || normProduct === 0) return 0;
  return dot / (Math.sqrt(normUser) * Math.sqrt(normProduct));
}

/** Alasan kecocokan yang disusun dari atribut nyata produk (maksimal 4). */
export function buildReasons(product: Product, quiz: QuizAnswers): string[] {
  const reasons: string[] = [];

  reasons.push(`Cocok untuk kulit ${SKIN_TYPE_LABELS[quiz.skin_type].toLowerCase()}`);

  const matchedConcerns = quiz.concerns.filter((c) => product.concerns.includes(c));
  matchedConcerns.slice(0, 2).forEach((concern: Concern) => {
    reasons.push(`Membantu mengatasi ${CONCERN_LABELS[concern].toLowerCase()}`);
  });

  if (product.fragrance_free && needsFragranceFree(quiz)) {
    reasons.push("Bebas parfum, sesuai kebutuhan kulit Anda");
  }
  if (product.alcohol_free && needsAlcoholFree(quiz)) {
    reasons.push("Bebas alkohol");
  }
  if (product.texture === "light" && wantsLightTexture(quiz)) {
    reasons.push("Bertekstur ringan");
  }

  return reasons.slice(0, 4);
}

/**
 * Fungsi utama: pilih maksimal `limit` produk untuk jawaban kuesioner.
 * 1) filter wajib -> 2) cosine similarity -> 3) urutkan -> 4) ambil teratas.
 * Fallback jujur:
 *  - tidak ada kandidat  -> mode "no_candidate"
 *  - semua skor 0        -> mode "popular_fallback" (urut popularitas, skor null)
 */
export function recommend(
  products: Product[],
  quiz: QuizAnswers,
  limit = 3,
): RecommendationResult {
  const candidates = products.filter((product) => passesHardFilter(product, quiz));

  if (candidates.length === 0) {
    return {
      mode: "no_candidate",
      items: [],
      message:
        "Belum ada produk aktif yang cocok dengan jenis kulit, budget, dan preferensi Anda. Coba naikkan budget atau ubah jawaban kuesioner.",
    };
  }

  const userVector = buildUserVector(quiz);
  const scored = candidates.map((product) => ({
    product,
    score: weightedCosine(userVector, buildProductVector(product)),
  }));

  const bestScore = Math.max(...scored.map((entry) => entry.score));

  if (bestScore <= 0) {
    const topByPopularity = [...candidates]
      .sort((a, b) => b.popularity - a.popularity || a.id - b.id)
      .slice(0, limit);

    return {
      mode: "popular_fallback",
      items: topByPopularity.map((product, index) => ({
        rank: index + 1,
        product,
        score: null,
        matchPercent: null,
        reasons: buildReasons(product, quiz),
      })),
      message:
        "Tidak ditemukan produk yang secara spesifik menangani keluhan pilihan Anda. Berikut produk yang cocok untuk jenis kulit dan budget Anda.",
    };
  }

  const top = scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.product.popularity - a.product.popularity ||
        a.product.id - b.product.id,
    )
    .slice(0, limit);

  return {
    mode: "cosine",
    items: top.map((entry, index) => ({
      rank: index + 1,
      product: entry.product,
      score: Number(entry.score.toFixed(4)),
      matchPercent: Math.round(entry.score * 100),
      reasons: buildReasons(entry.product, quiz),
    })),
  };
}
