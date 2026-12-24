import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { QuizQuestion } from "@/lib/quiz-config";
import { validateQuizQuestionUpdate } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ key: string }> };

async function loadQuestion(key: string): Promise<QuizQuestion> {
  const rows = await sql<QuizQuestion[]>`
    SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
    FROM quiz_questions WHERE key = ${key} LIMIT 1
  `;
  if (rows.length === 0) throw new ApiError(404, "Pertanyaan tidak ditemukan.");
  return rows[0];
}

/** Ubah satu pertanyaan (teks, dimensi, bobot, pilihan, status). */
export async function PATCH(request: NextRequest, context: Params) {
  try {
    await requireAdmin();
    const { key } = await context.params;
    const current = await loadQuestion(key);
    const input = validateQuizQuestionUpdate(await readJson(request));

    const options = input.options ?? current.options;
    const type = input.type ?? current.type;
    const maxSelect = type === "single" ? 1 : Math.min(input.max_select ?? current.max_select, options.length);

    const rows = await sql<QuizQuestion[]>`
      UPDATE quiz_questions SET
        title = ${input.title ?? current.title},
        help = ${input.help ?? current.help},
        type = ${type},
        dimension = ${input.dimension ?? current.dimension},
        weight = ${input.weight ?? current.weight},
        max_select = ${Math.max(1, maxSelect)},
        options = ${sql.json(options)},
        is_active = ${input.is_active ?? current.is_active},
        updated_at = now()
      WHERE key = ${key}
      RETURNING key, step, title, help, type, dimension, weight, max_select, options, is_active
    `;
    return ok({ question: rows[0] });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus pertanyaan. Minimal harus ada 1 pertanyaan aktif yang tersisa. */
export async function DELETE(_request: NextRequest, context: Params) {
  try {
    await requireAdmin();
    const { key } = await context.params;
    const current = await loadQuestion(key);

    if (current.is_active) {
      const [active] = await sql<{ count: number }[]>`
        SELECT COUNT(*)::int AS count FROM quiz_questions WHERE is_active = true
      `;
      if (active.count <= 1) {
        throw new ApiError(422, "Minimal harus ada satu pertanyaan aktif di kuesioner.");
      }
    }

    await sql`DELETE FROM quiz_questions WHERE key = ${key}`;

    // Rapikan urutan langkah setelah penghapusan.
    const remaining = await sql<{ key: string }[]>`
      SELECT key FROM quiz_questions ORDER BY step ASC
    `;
    await sql.begin(async (tx) => {
      for (const [index, row] of remaining.entries()) {
        await tx`UPDATE quiz_questions SET step = ${index + 1} WHERE key = ${row.key}`;
      }
    });

    return ok({ ok: true, key });
  } catch (error) {
    return errorResponse(error);
  }
}
