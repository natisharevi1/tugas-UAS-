import { ApiError, errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import {
  type Category,
  type Concern,
  type Sensitivity,
  type SkinType,
  type Texture,
  type TexturePref,
} from "@/lib/labels";
import type { AssessmentDetail, AssessmentItem, Product } from "@/lib/types";
import { parseId } from "@/lib/validation";

export const dynamic = "force-dynamic";

type AssessmentRow = {
  id: number;
  user_id: number;
  skin_type: SkinType;
  concerns: Concern[];
  sensitivity: Sensitivity;
  budget_max: number | null;
  texture_pref: TexturePref;
  prefer_fragrance_free: boolean;
  had_irritation: boolean;
  result_mode: AssessmentDetail["result_mode"];
  created_at: string;
};

type RecRow = {
  rank: number;
  score: number | null;
  reasons: string[];
  product_id: number;
  name: string;
  brand: string;
  category: Category;
  price: number;
  description: string;
  skin_types: SkinType[];
  concerns: Concern[];
  ingredients: string[];
  texture: Texture;
  fragrance_free: boolean;
  alcohol_free: boolean;
  popularity: number;
  is_active: boolean;
  feedback_rating: number | null;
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
      SELECT id, user_id, skin_type, concerns, sensitivity, budget_max, texture_pref,
             prefer_fragrance_free, had_irritation, result_mode, created_at
      FROM assessments WHERE id = ${id} LIMIT 1
    `;
    const assessment = assessments[0];
    if (!assessment) throw new ApiError(404, "Hasil kuesioner tidak ditemukan.");

    const isOwner = assessment.user_id === user.id;
    if (!isOwner && user.role !== "admin") {
      throw new ApiError(403, "Anda tidak berhak melihat hasil kuesioner ini.");
    }

    const rows = await sql<RecRow[]>`
      SELECT
        r.rank, r.score, r.reasons,
        p.id AS product_id, p.name, p.brand, p.category, p.price, p.description,
        p.skin_types, p.concerns, p.ingredients, p.texture,
        p.fragrance_free, p.alcohol_free, p.popularity, p.is_active,
        f.rating AS feedback_rating
      FROM recommendations r
      JOIN products p ON p.id = r.product_id
      LEFT JOIN feedback f ON f.assessment_id = r.assessment_id AND f.product_id = r.product_id
      WHERE r.assessment_id = ${id}
      ORDER BY r.rank ASC
    `;

    const items: AssessmentItem[] = rows.map((row) => {
      const product: Product = {
        id: row.product_id,
        name: row.name,
        brand: row.brand,
        category: row.category,
        price: row.price,
        description: row.description,
        skin_types: row.skin_types,
        concerns: row.concerns,
        ingredients: row.ingredients,
        texture: row.texture,
        fragrance_free: row.fragrance_free,
        alcohol_free: row.alcohol_free,
        popularity: row.popularity,
        is_active: row.is_active,
      };
      return {
        rank: row.rank,
        score: row.score,
        matchPercent: row.score === null ? null : Math.round(row.score * 100),
        reasons: row.reasons,
        product,
        feedbackRating: row.feedback_rating,
      };
    });

    return ok({
      assessment: {
        id: assessment.id,
        user_id: assessment.user_id,
        skin_type: assessment.skin_type,
        concerns: assessment.concerns,
        sensitivity: assessment.sensitivity,
        budget_max: assessment.budget_max,
        texture_pref: assessment.texture_pref,
        prefer_fragrance_free: assessment.prefer_fragrance_free,
        had_irritation: assessment.had_irritation,
        result_mode: assessment.result_mode,
        created_at: assessment.created_at,
      },
      items,
      isOwner,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
