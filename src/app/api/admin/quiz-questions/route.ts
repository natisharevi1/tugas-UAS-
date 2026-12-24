import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { QuizQuestion } from "@/lib/quiz-config";
import { validateQuizQuestionCreate, validateQuizReorder } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Seluruh pertanyaan (termasuk nonaktif) untuk editor admin. */
export async function GET() {
  try {
    await requireAdmin();
    const rows = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
      FROM quiz_questions ORDER BY step ASC
    `;
    return ok({ questions: rows });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Tambah pertanyaan baru (langsung di urutan terakhir). */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const input = validateQuizQuestionCreate(await readJson(request));

    const [existing] = await sql<{ count: number }[]>`
      SELECT COUNT(*)::int AS count FROM quiz_questions WHERE key = ${input.key}
    `;
    if (existing.count > 0) throw new ApiError(422, "Kunci pertanyaan sudah dipakai.");

    const [last] = await sql<{ step: number }[]>`
      SELECT COALESCE(MAX(step), 0)::int AS step FROM quiz_questions
    `;
    const step = last.step + 1;

    const rows = await sql<QuizQuestion[]>`
      INSERT INTO quiz_questions
        (key, step, title, help, type, dimension, weight, max_select, options, is_active, updated_at)
      VALUES
        (${input.key}, ${step}, ${input.title}, ${input.help}, ${input.type}, ${input.dimension},
         ${input.weight}, ${input.max_select}, ${sql.json(input.options)}, ${input.is_active}, now())
      RETURNING key, step, title, help, type, dimension, weight, max_select, options, is_active
    `;
    return ok({ question: rows[0] }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

/** Simpan urutan pertanyaan baru. Body: { keys: ["skin_type", ...] }. */
export async function PUT(request: NextRequest) {
  try {
    await requireAdmin();
    const keys = validateQuizReorder(await readJson(request));

    const existing = await sql<{ key: string }[]>`SELECT key FROM quiz_questions`;
    const known = new Set(existing.map((row) => row.key));
    for (const key of keys) {
      if (!known.has(key)) throw new ApiError(422, "Ada pertanyaan yang tidak ditemukan.");
    }

    await sql.begin(async (tx) => {
      for (const [index, key] of keys.entries()) {
        await tx`
          UPDATE quiz_questions SET step = ${index + 1}, updated_at = now()
          WHERE key = ${key}
        `;
      }
    });

    const rows = await sql<QuizQuestion[]>`
      SELECT key, step, title, help, type, dimension, weight, max_select, options, is_active
      FROM quiz_questions ORDER BY step ASC
    `;
    return ok({ questions: rows });
  } catch (error) {
    return errorResponse(error);
  }
}
