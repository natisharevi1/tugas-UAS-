// ============================================================================
// MESIN REKOMENDASI (FITUR AI)
// Rule-based content scoring: bobot tiap dimensi jawaban (jenis kulit, keluhan,
// kebutuhan, tekstur) dikalikan kecocokan atribut produk. Deterministik, tanpa
// API luar, dan memakai produk nyata dari database.
// ============================================================================

import {
  CONCERN_LABELS,
  NEED_LABELS,
  SKIN_TYPE_LABELS,
  TEXTURE_PREF_LABELS,
} from "./labels";
import { deriveProfile, dimensionWeights, type QuizQuestion } from "./quiz-config";
import type {
  AnswerMap,
  Product,
  RecommendationResult,
  SkinProfile,
} from "./types";

export type RuleWeights = {
  skin_type: number;
  concern: number;
  need: number;
  texture: number;
};

export const DEFAULT_WEIGHTS: RuleWeights = {
  skin_type: 2,
  concern: 3,
  need: 3,
  texture: 1,
};

export function ruleWeights(questions: QuizQuestion[]): RuleWeights {
  const weights = dimensionWeights(questions);
  return {
    skin_type: Math.max(0, weights.skin_type),
    concern: Math.max(0, weights.concern),
    need: Math.max(0, weights.need),
    texture: Math.max(0, weights.texture),
  };
}

/**
 * Filter wajib: produk aktif dan (bila jenis kulit diketahui) cocok untuk jenis
 * kulit tersebut. Filter lain dipakai sebagai skor agar rekomendasi tidak kosong.
 */
export function passesHardFilter(product: Product, profile: SkinProfile): boolean {
  if (!product.is_active) return false;
  if (profile.skin_type && !product.skin_types.includes(profile.skin_type)) return false;
  return true;
}

export function maxPossibleScore(profile: SkinProfile, weights: RuleWeights): number {
  const concerns = Math.min(profile.concerns.length, 3);
  return (
    (profile.skin_type ? weights.skin_type : 0) +
    concerns * weights.concern +
    (profile.need ? weights.need : 0) +
    (profile.texture_pref && profile.texture_pref !== "any" ? weights.texture : 0) +
    0.5
  );
}

/** Skor mentah 0..maxPossibleScore, dihitung dari atribut nyata produk. */
export function rawScore(product: Product, profile: SkinProfile, weights: RuleWeights): number {
  let score = 0;

  if (profile.skin_type && product.skin_types.includes(profile.skin_type)) {
    score += weights.skin_type;
  }

  for (const concern of profile.concerns.slice(0, 3)) {
    if (product.concerns.includes(concern)) score += weights.concern;
  }

  if (profile.need && product.needs.includes(profile.need)) {
    score += weights.need;
  }

  if (
    profile.texture_pref &&
    profile.texture_pref !== "any" &&
    product.texture === profile.texture_pref
  ) {
    score += weights.texture;
  }

  // Bonus kecil untuk kulit sensitif: produk bebas parfum lebih aman.
  if (profile.sensitivity === "high" && product.fragrance_free) score += 0.5;

  return score;
}

/** Alasan kecocokan yang disusun dari atribut nyata produk (maksimal 4). */
export function buildReasons(product: Product, profile: SkinProfile): string[] {
  const reasons: string[] = [];

  if (profile.skin_type && product.skin_types.includes(profile.skin_type)) {
    reasons.push(`Cocok untuk kulit ${SKIN_TYPE_LABELS[profile.skin_type].toLowerCase()}`);
  }

  const matched = profile.concerns.filter((concern) => product.concerns.includes(concern));
  matched.slice(0, 2).forEach((concern) => {
    reasons.push(`Membantu mengatasi ${CONCERN_LABELS[concern].toLowerCase()}`);
  });

  if (profile.need && product.needs.includes(profile.need)) {
    reasons.push(`Sesuai kebutuhan: ${NEED_LABELS[profile.need].toLowerCase()}`);
  }

  if (
    profile.texture_pref &&
    profile.texture_pref !== "any" &&
    product.texture === profile.texture_pref
  ) {
    reasons.push(`Tekstur ${TEXTURE_PREF_LABELS[profile.texture_pref].toLowerCase()} sesuai preferensi`);
  }

  if (profile.sensitivity === "high" && product.fragrance_free) {
    reasons.push("Bebas parfum untuk kulit sensitif");
  }

  if (reasons.length === 0) {
    reasons.push("Produk aktif yang tersedia di katalog Emina");
  }

  return reasons.slice(0, 4);
}

/**
 * Fungsi utama: pilih maksimal `limit` produk untuk jawaban kuesioner.
 * 1) filter wajib -> 2) skor aturan -> 3) urutkan -> 4) ambil teratas.
 * Fallback jujur:
 *  - tidak ada produk aktif sama sekali -> mode "no_candidate"
 *  - tidak ada skor > 0 -> mode "popular_fallback" (urut popularitas)
 */
export function recommend(
  products: Product[],
  answers: AnswerMap,
  questions: QuizQuestion[],
  limit = 3,
): RecommendationResult {
  const profile = deriveProfile(answers, questions);
  const weights = ruleWeights(questions);

  const active = products.filter((product) => product.is_active);
  if (active.length === 0) {
    return {
      mode: "no_candidate",
      items: [],
      message:
        "Belum ada produk aktif di katalog. Silakan hubungi admin untuk menambahkan produk.",
    };
  }

  // Tahap 1: filter jenis kulit. Bila hasilnya kosong, jangan biarkan pengguna
  // tanpa rekomendasi: gunakan seluruh produk aktif pada tahap fallback.
  const strict = active.filter((product) => passesHardFilter(product, profile));
  const candidates = strict.length > 0 ? strict : active;

  const scores = candidates.map((product) => ({
    product,
    raw: rawScore(product, profile, weights),
  }));
  const best = Math.max(...scores.map((entry) => entry.raw));

  if (best <= 0) {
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
        reasons: buildReasons(product, profile),
      })),
      message:
        "Belum ada produk yang sangat spesifik untuk jawabanmu. Berikut produk Emina yang paling banyak dipilih pengguna.",
    };
  }

  const maxScore = Math.max(1, maxPossibleScore(profile, weights));
  const top = scores
    .sort((a, b) => b.raw - a.raw || b.product.popularity - a.product.popularity || a.product.id - b.product.id)
    .slice(0, limit);

  return {
    mode: "rule_match",
    items: top.map((entry, index) => {
      const score = Math.min(1, entry.raw / maxScore);
      return {
        rank: index + 1,
        product: entry.product,
        score: Number(score.toFixed(4)),
        matchPercent: Math.round(score * 100),
        reasons: buildReasons(entry.product, profile),
      };
    }),
  };
}
