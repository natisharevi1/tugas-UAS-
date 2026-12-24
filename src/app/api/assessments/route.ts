import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { recommend } from "@/lib/recommender";
import type { AssessmentSummary, Product } from "@/lib/types";
import { validateQuiz } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Riwayat kuesioner milik pengguna yang sedang login. */
export async function GET() {
  try {
    const user = await requireUser();
    const rows = await sql<AssessmentSummary[]>`
      SELECT
        a.id,
        a.skin_type,
        a.concerns,
        a.result_mode,
        a.created_at,
        (SELECT COUNT(*)::int FROM recommendations r WHERE r.assessment_id = a.id) AS item_count,
        (SELECT COUNT(*)::int FROM feedback f WHERE f.assessment_id = a.id) AS rating_count,
        (SELECT p.name FROM recommendations r JOIN products p ON p.id = r.product_id
          WHERE r.assessment_id = a.id ORDER BY r.rank ASC LIMIT 1) AS top_product_name,
        (SELECT p.brand FROM recommendations r JOIN products p ON p.id = r.product_id
          WHERE r.assessment_id = a.id ORDER BY r.rank ASC LIMIT 1) AS top_product_brand
      FROM assessments a
      WHERE a.user_id = ${user.id}
      ORDER BY a.created_at DESC, a.id DESC
    `;
    return ok({ assessments: rows });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Simpan kuesioner + hitung rekomendasi AI + simpan hasilnya. */
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role === "admin") {
      throw new ApiError(
        403,
        "Admin tidak mengisi kuesioner. Kuesioner hanya untuk pengguna biasa; admin mengelola teksnya di Dashboard.",
      );
    }
    const quiz = validateQuiz(await readJson(request));

    const products = await sql<Product[]>`
      SELECT * FROM products WHERE is_active = true ORDER BY id ASC
    `;
    const result = recommend(products, quiz, 3);

    // Simpan assessment + rekomendasi dalam satu transaksi (semua berhasil atau tidak sama sekali).
    const assessmentId = await sql.begin(async (tx) => {
      const inserted = await tx<{ id: number }[]>`
        INSERT INTO assessments
          (user_id, skin_type, concerns, sensitivity, budget_max, texture_pref,
           prefer_fragrance_free, had_irritation, result_mode)
        VALUES
          (${user.id}, ${quiz.skin_type}, ${quiz.concerns}, ${quiz.sensitivity}, ${quiz.budget_max},
           ${quiz.texture_pref}, ${quiz.prefer_fragrance_free}, ${quiz.had_irritation}, ${result.mode})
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
