import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { deriveProfile, type QuizQuestion } from "@/lib/quiz-config";
import { recommend } from "@/lib/recommender";
import { loadRecommendationRules } from "@/lib/rules";
import type { AssessmentSummary, Product } from "@/lib/types";
import { validateQuizAnswers } from "@/lib/validation";

export const dynamic = "force-dynamic";

type SummaryRow = {
  id: number;
  answers: AssessmentSummary["answers"];
  result_mode: AssessmentSummary["result_mode"];
  created_at: string;
  item_count: number;
  top_product_name: string | null;
  top_product_image: string | null;
};

/** Riwayat kuesioner milik pengguna yang sedang login. */
export async function GET() {
  try {
    const user = await requireUser();
    const rows = await sql<SummaryRow[]>`
      SELECT
        a.id,
        a.answers,
        a.result_mode,
        a.created_at,
        (SELECT COUNT(*)::int FROM recommendations r WHERE r.assessment_id = a.id) AS item_count,
        (SELECT p.name FROM recommendations r JOIN products p ON p.id = r.product_id
          WHERE r.assessment_id = a.id ORDER BY r.rank ASC LIMIT 1) AS top_product_name,
        (SELECT p.image_url FROM recommendations r JOIN products p ON p.id = r.product_id
          WHERE r.assessment_id = a.id ORDER BY r.rank ASC LIMIT 1) AS top_product_image
      FROM assessments a
      WHERE a.user_id = ${user.id}
      ORDER BY a.created_at DESC, a.id DESC
    `;

    const questions = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
      FROM quiz_questions ORDER BY step ASC
    `;

    const assessments: AssessmentSummary[] = rows.map((row) => ({
      id: row.id,
      answers: row.answers,
      profile: deriveProfile(row.answers, questions),
      result_mode: row.result_mode,
      created_at: row.created_at,
      item_count: row.item_count,
      top_product_name: row.top_product_name,
      top_product_image: row.top_product_image,
    }));

    return ok({ assessments });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Simpan kuesioner + hitung rekomendasi + simpan hasilnya. */
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role === "admin") {
      throw new ApiError(
        403,
        "Admin tidak mengisi kuesioner. Kuesioner hanya untuk pengguna biasa; admin mengelola pertanyaannya di Dashboard.",
      );
    }

    const questions = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
      FROM quiz_questions WHERE is_active = true ORDER BY step ASC
    `;
    const answers = validateQuizAnswers(await readJson(request), questions);
    const profile = deriveProfile(answers, questions);

    const products = await sql<Product[]>`
      SELECT * FROM products WHERE is_active = true ORDER BY id ASC
    `;
    const rules = await loadRecommendationRules(true);
    const result = recommend(products, answers, questions, 3, rules);

    const assessmentId = await sql.begin(async (tx) => {
      const inserted = await tx<{ id: number }[]>`
        INSERT INTO assessments
          (user_id, answers, skin_type, concerns, sensitivity, texture_pref, result_mode)
        VALUES
          (${user.id}, ${tx.json(answers)}, ${profile.skin_type}, ${profile.concerns},
           ${profile.sensitivity}, ${profile.texture_pref}, ${result.mode})
        RETURNING id
      `;
      const newId = inserted[0].id;

      for (const item of result.items) {
        await tx`
          INSERT INTO recommendations (assessment_id, product_id, score, rank, reasons)
          VALUES (${newId}, ${item.product.id}, ${item.score}, ${item.rank}, ${item.reasons})
        `;
      }
      return newId;
    });

    return ok(
      {
        assessment_id: assessmentId,
        mode: result.mode,
        message: result.message ?? null,
        items: result.items,
      },
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
