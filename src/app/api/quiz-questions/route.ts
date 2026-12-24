import { errorResponse, ok } from "@/lib/api";
import { sql } from "@/lib/db";
import { DEFAULT_QUIZ_QUESTIONS, withDefaults, type QuizQuestion } from "@/lib/quiz-config";

export const dynamic = "force-dynamic";

/** Teks kuesioner untuk halaman pengguna. Terbuka tanpa login (dibaca halaman /quiz). */
export async function GET() {
  try {
    const rows = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, options FROM quiz_questions ORDER BY step ASC
    `;
    const questions = rows.length > 0 ? withDefaults(rows) : DEFAULT_QUIZ_QUESTIONS;
    return ok({ questions });
  } catch (error) {
    return errorResponse(error);
  }
}
