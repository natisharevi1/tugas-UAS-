import { errorResponse, ok } from "@/lib/api";
import { sql } from "@/lib/db";
import type { QuizQuestion } from "@/lib/quiz-config";

export const dynamic = "force-dynamic";

/** Pertanyaan kuesioner aktif untuk halaman pengguna (tanpa login). */
export async function GET() {
  try {
    const rows = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
      FROM quiz_questions
      WHERE is_active = true
      ORDER BY step ASC
    `;
    return ok({ questions: rows });
  } catch (error) {
    return errorResponse(error);
  }
}
