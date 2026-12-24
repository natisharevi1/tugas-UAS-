import { ApiError, errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { deriveProfile, type QuizQuestion } from "@/lib/quiz-config";
import { buildRoutine } from "@/lib/routine";
import { loadRecommendationRules } from "@/lib/rules";
import type { AssessmentDetail, AssessmentItem, Product } from "@/lib/types";
import { parseId } from "@/lib/validation";

export const dynamic = "force-dynamic";

type AssessmentRow = {
  id: number;
  user_id: number;
  answers: AssessmentDetail["answers"];
  result_mode: AssessmentDetail["result_mode"];
  created_at: string;
  skin_type: string | null;
  concerns: AssessmentDetail["profile"]["concerns"];
  sensitivity: AssessmentDetail["profile"]["sensitivity"];
  texture_pref: AssessmentDetail["profile"]["texture_pref"];
};

type RecRow = {
  rank: number;
  score: number | null;
  reasons: string[];
  product_id: number;
  name: string;
  brand: string;
  category: Product["category"];
  price: number;
  description: string;
  benefits: string[];
  skin_types: Product["skin_types"];
  concerns: Product["concerns"];
  needs: Product["needs"];
  ingredients: string[];
  texture: Product["texture"];
  fragrance_free: boolean;
  alcohol_free: boolean;
  popularity: number;
  image_url: string;
  is_active: boolean;
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id: rawId } = await context.params;
    const id = parseId(rawId);

    const assessments = await sql<AssessmentRow[]>`
      SELECT id, user_id, answers, result_mode, created_at,
             skin_type, concerns, sensitivity, texture_pref
      FROM assessments WHERE id = ${id} LIMIT 1
    `;
    const assessment = assessments[0];
    if (!assessment) throw new ApiError(404, "Hasil kuesioner tidak ditemukan.");

    const isOwner = assessment.user_id === user.id;
    if (!isOwner && user.role !== "admin") {
      throw new ApiError(403, "Anda tidak berhak melihat hasil kuesioner ini.");
    }

    const questions = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
      FROM quiz_questions ORDER BY step ASC
    `;

    const rows = await sql<RecRow[]>`
      SELECT
        r.rank, r.score, r.reasons,
        p.id AS product_id, p.name, p.brand, p.category, p.price, p.description, p.benefits,
        p.skin_types, p.concerns, p.needs, p.ingredients, p.texture,
        p.fragrance_free, p.alcohol_free, p.popularity, p.image_url, p.is_active
      FROM recommendations r
      JOIN products p ON p.id = r.product_id
      WHERE r.assessment_id = ${id}
      ORDER BY r.rank ASC
    `;

    const items: AssessmentItem[] = rows.map((row) => ({
      rank: row.rank,
      score: row.score,
      matchPercent: row.score === null ? null : Math.round(row.score * 100),
      reasons: row.reasons,
      product: {
        id: row.product_id,
        name: row.name,
        brand: row.brand,
        category: row.category,
        price: row.price,
        description: row.description,
        benefits: row.benefits,
        skin_types: row.skin_types,
        concerns: row.concerns,
        needs: row.needs,
        ingredients: row.ingredients,
        texture: row.texture,
        fragrance_free: row.fragrance_free,
        alcohol_free: row.alcohol_free,
        popularity: row.popularity,
        image_url: row.image_url,
        is_active: row.is_active,
      },
    }));

    const derived = deriveProfile(assessment.answers, questions);

    const [activeProducts, rules] = await Promise.all([
      sql<Product[]>`SELECT * FROM products WHERE is_active = true ORDER BY id ASC`,
      loadRecommendationRules(true),
    ]);
    const profile: AssessmentDetail["profile"] = {
      skin_type:
        derived.skin_type ??
        (assessment.skin_type as AssessmentDetail["profile"]["skin_type"]),
      concerns:
        derived.concerns.length > 0 ? derived.concerns : assessment.concerns,
      need: derived.need,
      texture_pref: derived.texture_pref ?? assessment.texture_pref,
      sensitivity: derived.sensitivity ?? assessment.sensitivity,
    };
    const routine = buildRoutine(items, activeProducts, profile, questions, rules);

    return ok({
      assessment: {
        id: assessment.id,
        user_id: assessment.user_id,
        answers: assessment.answers,
        profile,
        result_mode: assessment.result_mode,
        created_at: assessment.created_at,
      },
      items,
      routine,
      isOwner,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
