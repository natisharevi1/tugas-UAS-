import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { validateFeedback } from "@/lib/validation";

/** Kirim / perbarui rating bintang untuk produk yang direkomendasikan pada kuesioner milik sendiri. */
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const input = validateFeedback(await readJson(request));

    const assessments = await sql<{ id: number; user_id: number }[]>`
      SELECT id, user_id FROM assessments WHERE id = ${input.assessment_id} LIMIT 1
    `;
    const assessment = assessments[0];
    if (!assessment) throw new ApiError(404, "Hasil kuesioner tidak ditemukan.");
    if (assessment.user_id !== user.id) {
      throw new ApiError(403, "Anda hanya bisa menilai hasil kuesioner milik sendiri.");
    }

    const recs = await sql<{ id: number }[]>`
      SELECT id FROM recommendations
      WHERE assessment_id = ${input.assessment_id} AND product_id = ${input.product_id}
      LIMIT 1
    `;
    if (recs.length === 0) {
      throw new ApiError(422, "Produk ini bukan bagian dari rekomendasi pada kuesioner tersebut.");
    }

    const saved = await sql<{ id: number; rating: number; updated_at: string }[]>`
      INSERT INTO feedback (assessment_id, user_id, product_id, rating)
      VALUES (${input.assessment_id}, ${user.id}, ${input.product_id}, ${input.rating})
      ON CONFLICT (assessment_id, product_id)
      DO UPDATE SET rating = EXCLUDED.rating, updated_at = now()
      RETURNING id, rating, updated_at
    `;

    return ok({ feedback: saved[0] });
  } catch (error) {
    return errorResponse(error);
  }
}
