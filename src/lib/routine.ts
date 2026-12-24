// Panduan urutan skincare pagi & malam dari produk yang benar-benar ada di katalog.
// - Pakai produk hasil kuesioner bila kategorinya cocok.
// - Bila kategori belum ada di hasil, ambil produk pelengkap dari database yang
//   paling sesuai dengan profil (tetap wajib lolos filter jenis kulit).
// - Kategori yang tidak tersedia di database tidak ditampilkan.

import type { Category } from "./labels";
import type { QuizQuestion } from "./quiz-config";
import {
  passesHardFilter,
  rawScore,
  ruleWeights,
  type RuleWeights,
} from "./recommender";
import type {
  AssessmentItem,
  Product,
  RecommendationRule,
  RoutinePlan,
  RoutineStep,
  SkinProfile,
} from "./types";

const MORNING_ORDER: Category[] = ["cleanser", "toner", "serum", "moisturizer", "sunscreen"];
const NIGHT_ORDER: Category[] = ["cleanser", "toner", "serum", "treatment", "moisturizer"];

const CATEGORY_NOTES: Record<Category, string> = {
  cleanser: "Bersihkan wajah dengan air, lalu bilas sampai bersih.",
  toner: "Tepuk lembut ke wajah setelah membersihkan wajah.",
  serum: "Ratakan beberapa tetes ke wajah sebelum pelembap.",
  moisturizer: "Ratakan pelembap ke seluruh wajah setelah dibersihkan.",
  sunscreen: "Pakai di pagi hari. Ulangi bila banyak beraktivitas di luar ruangan.",
  treatment: "Pakai sesuai kebutuhan dan petunjuk pada kemasan.",
};

function pickStep(
  category: Category,
  items: AssessmentItem[],
  products: Product[],
  profile: SkinProfile,
  weights: RuleWeights,
  rules: RecommendationRule[],
): RoutineStep | null {
  const recommended = items.find(
    (item) => item.product.is_active && item.product.category === category,
  );

  if (recommended) {
    return {
      order: 0,
      category,
      product: recommended.product,
      source: "recommendation",
      note: CATEGORY_NOTES[category],
    };
  }

  const candidates = products.filter(
    (product) =>
      product.is_active &&
      product.category === category &&
      passesHardFilter(product, profile),
  );
  if (candidates.length === 0) return null;

  const scores = new Map(
    candidates.map((product) => [product.id, rawScore(product, profile, weights, rules)]),
  );
  const best = [...candidates].sort(
    (a, b) =>
      (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) ||
      b.popularity - a.popularity ||
      a.id - b.id,
  )[0];

  return {
    order: 0,
    category,
    product: best,
    source: "complement",
    note: CATEGORY_NOTES[category],
  };
}

function buildSteps(
  order: Category[],
  items: AssessmentItem[],
  products: Product[],
  profile: SkinProfile,
  weights: RuleWeights,
  rules: RecommendationRule[],
): RoutineStep[] {
  const steps: RoutineStep[] = [];
  for (const category of order) {
    const step = pickStep(category, items, products, profile, weights, rules);
    if (step) {
      steps.push({ ...step, order: steps.length + 1 });
    }
  }
  return steps;
}

export function buildRoutine(
  items: AssessmentItem[],
  products: Product[],
  profile: SkinProfile,
  questions: QuizQuestion[],
  rules: RecommendationRule[] = [],
): RoutinePlan {
  const weights = ruleWeights(questions);
  const activeRules = rules.filter((rule) => rule.is_active);

  return {
    morning: buildSteps(MORNING_ORDER, items, products, profile, weights, activeRules),
    night: buildSteps(NIGHT_ORDER, items, products, profile, weights, activeRules),
  };
}
