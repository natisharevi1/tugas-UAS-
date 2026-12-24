// ============================================================================
// MESIN REKOMENDASI (FITUR AI)
// Rule-based content scoring: bobot tiap dimensi jawaban (jenis kulit, keluhan,
// kebutuhan, sensitivitas, tekstur) dikalikan kecocokan atribut produk, ditambah
// bonus dari aturan yang dibuat admin. Deterministik, tanpa API luar, dan
// memakai produk nyata dari database.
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
  RecommendationRule,
  RecommendationResult,
  SkinProfile,
} from "./types";

export type RuleWeights = {
  skin_type: number;
  concern: number;
  need: number;
  sensitivity: number;
  texture: number;
};

export const DEFAULT_WEIGHTS: RuleWeights = {
  skin_type: 2,
  concern: 3,
  need: 3,
  sensitivity: 2,
  texture: 1,
};

/** Batas total bonus aturan per produk agar tidak mendominasi skor dasar. */
export const MAX_RULE_BONUS = 6;

export function ruleWeights(questions: QuizQuestion[]): RuleWeights {
  const weights = dimensionWeights(questions);
  return {
    skin_type: Math.max(0, weights.skin_type),
    concern: Math.max(0, weights.concern),
    need: Math.max(0, weights.need),
    sensitivity: Math.max(0, weights.sensitivity),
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

/** Apakah jawaban pengguna memenuhi syarat sebuah aturan admin. */
export function ruleMatchesProfile(rule: RecommendationRule, profile: SkinProfile): boolean {
  if (!rule.is_active) return false;
  switch (rule.dimension) {
    case "skin_type":
      return profile.skin_type === rule.value;
    case "concern":
      return profile.concerns.includes(rule.value as SkinProfile["concerns"][number]);
    case "need":
      return profile.need === rule.value;
    case "sensitivity":
      return profile.sensitivity === rule.value;
    case "texture":
      return (
        profile.texture_pref !== null &&
        profile.texture_pref !== "any" &&
        profile.texture_pref === rule.value
      );
    default:
      return false;
  }
}

/** Aturan aktif yang cocok dengan profil DAN memuat produk ini. */
export function matchedRules(
  product: Product,
  profile: SkinProfile,
  rules: RecommendationRule[],
): RecommendationRule[] {
  return rules.filter(
    (rule) =>
      rule.product_ids.includes(product.id) && ruleMatchesProfile(rule, profile),
  );
}

export function maxPossibleScore(
  profile: SkinProfile,
  weights: RuleWeights,
  rules: RecommendationRule[] = [],
): number {
  const concerns = Math.min(profile.concerns.length, 3);
  const ruleCeiling = Math.min(
    MAX_RULE_BONUS,
    rules
      .filter((rule) => ruleMatchesProfile(rule, profile))
      .reduce((sum, rule) => sum + rule.bonus, 0),
  );
  return (
    (profile.skin_type ? weights.skin_type : 0) +
    concerns * weights.concern +
    (profile.need ? weights.need : 0) +
    (profile.sensitivity === "high" ? weights.sensitivity : 0) +
    (profile.texture_pref && profile.texture_pref !== "any" ? weights.texture : 0) +
    ruleCeiling
  );
}

/** Skor mentah 0..maxPossibleScore, dihitung dari atribut nyata produk. */
export function rawScore(
  product: Product,
  profile: SkinProfile,
  weights: RuleWeights,
  rules: RecommendationRule[] = [],
): number {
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

  // Kulit sensitif: produk bebas parfum lebih nyaman dipakai.
  if (profile.sensitivity === "high" && product.fragrance_free) {
    score += weights.sensitivity;
  }

  if (
    profile.texture_pref &&
    profile.texture_pref !== "any" &&
    product.texture === profile.texture_pref
  ) {
    score += weights.texture;
  }

  // Bonus dari aturan admin (dibatasi agar tetap wajar).
  const ruleBonus = matchedRules(product, profile, rules).reduce(
    (sum, rule) => sum + rule.bonus,
    0,
  );
  score += Math.min(MAX_RULE_BONUS, ruleBonus);

  return score;
}

/** Alasan kecocokan yang disusun dari atribut nyata produk (maksimal 4). */
export function buildReasons(
  product: Product,
  profile: SkinProfile,
  rules: RecommendationRule[] = [],
): string[] {
  const reasons: string[] = [];

  // Alasan dari aturan admin maksimal 2, agar alasan atribut produk tetap tampil.
  for (const rule of matchedRules(product, profile, rules).slice(0, 2)) {
    if (rule.reason) reasons.push(rule.reason);
  }

  if (profile.skin_type && product.skin_types.includes(profile.skin_type)) {
    reasons.push(`Cocok untuk kulit ${SKIN_TYPE_LABELS[profile.skin_type].toLowerCase()}`);
  }

  const matched = profile.concerns.filter((concern) => product.concerns.includes(concern));
  matched.slice(0, 2).forEach((concern) => {
    reasons.push(`Cocok untuk kulit dengan ${CONCERN_LABELS[concern].toLowerCase()}`);
  });

  if (profile.need && product.needs.includes(profile.need)) {
    reasons.push(`Sesuai kebutuhan: ${NEED_LABELS[profile.need].toLowerCase()}`);
  }

  if (
    profile.texture_pref &&
    profile.texture_pref !== "any" &&
    product.texture === profile.texture_pref
  ) {
    reasons.push(`Tekstur ${TEXTURE_PREF_LABELS[profile.texture_pref].toLowerCase()} sesuai preferensimu`);
  }

  if (profile.sensitivity === "high" && product.fragrance_free) {
    reasons.push("Bebas parfum, lebih nyaman untuk kulit sensitif");
  }

  if (reasons.length === 0) {
    reasons.push("Produk aktif yang tersedia di katalog Emina");
  }

  return [...new Set(reasons)].slice(0, 4);
}

/**
 * Fungsi utama: pilih maksimal `limit` produk untuk jawaban kuesioner.
 * 1) filter wajib -> 2) skor aturan -> 3) urutkan -> 4) ambil teratas.
 * `rules` berisi aturan bonus buatan admin (opsional; default kosong).
 * Fallback jujur:
 *  - tidak ada produk aktif sama sekali -> mode "no_candidate"
 *  - tidak ada skor > 0 -> mode "popular_fallback" (urut popularitas)
 */
export function recommend(
  products: Product[],
  answers: AnswerMap,
  questions: QuizQuestion[],
  limit = 3,
  rules: RecommendationRule[] = [],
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
  const activeRules = rules.filter((rule) => rule.is_active);

  const scores = candidates.map((product) => ({
    product,
    raw: rawScore(product, profile, weights, activeRules),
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
        reasons: buildReasons(product, profile, activeRules),
      })),
      message:
        "Belum ada produk yang sangat spesifik untuk jawabanmu. Berikut produk Emina yang paling banyak dipilih pengguna.",
    };
  }

  const maxScore = Math.max(1, maxPossibleScore(profile, weights, activeRules));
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
        reasons: buildReasons(entry.product, profile, activeRules),
      };
    }),
  };
}
