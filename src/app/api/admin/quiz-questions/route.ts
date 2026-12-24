import type { NextRequest } from "next/server";
import { errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { DEFAULT_QUIZ_QUESTIONS, withDefaults, type QuizQuestion } from "@/lib/quiz-config";
import { validateQuizQuestionsUpdate } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Teks kuesioner untuk halaman editor admin. */
export async function GET() {
  try {
    await requireAdmin();
    const rows = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, options FROM quiz_questions ORDER BY step ASC
    `;
    return ok({ questions: rows.length > 0 ? withDefaults(rows) : DEFAULT_QUIZ_QUESTIONS });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Simpan perubahan teks kuesioner. Hanya teks/label; nilai pilihan tetap. */
export async function PUT(request: NextRequest) {
  try {
    await requireAdmin();
    const questions = validateQuizQuestionsUpdate(await readJson(request));

    await sql.begin(async (tx) => {
      for (const question of questions) {
        await tx`
          INSERT INTO quiz_questions (key, step, title, help, options, updated_at)
          VALUES (${question.key}, ${question.step}, ${question.title}, ${question.help},
                  ${tx.json(question.options)}, now())
          ON CONFLICT (key) DO UPDATE SET
            step = EXCLUDED.step,
            title = EXCLUDED.title,
            help = EXCLUDED.help,
            options = EXCLUDED.options,
            updated_at = now()
        `;
      }
    });

    return ok({ questions });
  } catch (error) {
    return errorResponse(error);
  }
}
