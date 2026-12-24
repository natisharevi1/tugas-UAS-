import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { loadRecommendationRules } from "@/lib/rules";
import type { RecommendationRule } from "@/lib/types";
import { validateRuleCreate } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Semua aturan rekomendasi (termasuk nonaktif) — hanya admin. */
export async function GET() {
  try {
    await requireAdmin();
    const rules = await loadRecommendationRules(false);
    return ok({ rules });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Pastikan semua produk yang dipilih benar-benar ada di database. */
async function assertProductsExist(ids: number[]) {
  const rows = await sql<{ id: number }[]>`
    SELECT id FROM products WHERE id IN ${sql(ids)}
  `;
  if (rows.length !== ids.length) {
    throw new ApiError(422, "Ada produk yang dipilih tetapi tidak ditemukan di katalog.");
  }
}

/** Tambah aturan rekomendasi baru — hanya admin. */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const input = validateRuleCreate(await readJson(request));
    await assertProductsExist(input.product_ids);

    const rule = await sql.begin(async (tx) => {
      const rows = await tx<Omit<RecommendationRule, "product_ids">[]>`
        INSERT INTO recommendation_rules (name, dimension, value, bonus, reason, is_active)
        VALUES (${input.name}, ${input.dimension}, ${input.value}, ${input.bonus},
                ${input.reason}, ${input.is_active})
        RETURNING id, name, dimension, value, bonus::float8 AS bonus, reason, is_active,
                  created_at, updated_at
      `;
      const created = rows[0];
      await tx`
        INSERT INTO recommendation_rule_products ${tx(
          input.product_ids.map((productId) => ({
            rule_id: created.id,
            product_id: productId,
          })),
          "rule_id",
          "product_id",
        )}
      `;
      return { ...created, product_ids: input.product_ids };
    });

    return ok({ rule }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
