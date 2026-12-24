import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { parseId } from "@/lib/validation";
import { validateRuleUpdate, type RuleInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

async function assertProductsExist(ids: number[]) {
  const rows = await sql<{ id: number }[]>`
    SELECT id FROM products WHERE id IN ${sql(ids)}
  `;
  if (rows.length !== ids.length) {
    throw new ApiError(422, "Ada produk yang dipilih tetapi tidak ditemukan di katalog.");
  }
}

/** Ubah aturan rekomendasi — hanya admin. */
export async function PATCH(request: NextRequest, context: Params) {
  try {
    await requireAdmin();
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    const input = validateRuleUpdate(await readJson(request));
    const { product_ids, ...fields } = input;

    const existing = await sql<{ id: number }[]>`
      SELECT id FROM recommendation_rules WHERE id = ${id} LIMIT 1
    `;
    if (existing.length === 0) throw new ApiError(404, "Aturan tidak ditemukan.");

    if (product_ids) await assertProductsExist(product_ids);

    const keys = Object.keys(fields) as (keyof Omit<RuleInput, "product_ids">)[];
    if (keys.length > 0) {
      await sql`
        UPDATE recommendation_rules
        SET ${sql(fields, ...keys)}, updated_at = now()
        WHERE id = ${id}
      `;
    } else {
      await sql`
        UPDATE recommendation_rules SET updated_at = now() WHERE id = ${id}
      `;
    }

    if (product_ids) {
      await sql.begin(async (tx) => {
        await tx`DELETE FROM recommendation_rule_products WHERE rule_id = ${id}`;
        await tx`
          INSERT INTO recommendation_rule_products ${tx(
            product_ids.map((productId) => ({ rule_id: id, product_id: productId })),
            "rule_id",
            "product_id",
          )}
        `;
      });
    }

    const [rule] = await sql<
      (Omit<RuleInput, "product_ids"> & {
        id: number;
        created_at: string;
        updated_at: string;
        product_ids: number[];
      })[]
    >`
      SELECT
        r.id, r.name, r.dimension, r.value, r.bonus::float8 AS bonus, r.reason,
        r.is_active, r.created_at, r.updated_at,
        COALESCE(array_agg(rp.product_id ORDER BY rp.product_id)
          FILTER (WHERE rp.product_id IS NOT NULL), '{}')::int[] AS product_ids
      FROM recommendation_rules r
      LEFT JOIN recommendation_rule_products rp ON rp.rule_id = r.id
      WHERE r.id = ${id}
      GROUP BY r.id
    `;

    return ok({ rule });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus aturan rekomendasi — hanya admin. */
export async function DELETE(_request: NextRequest, context: Params) {
  try {
    await requireAdmin();
    const { id: rawId } = await context.params;
    const id = parseId(rawId);

    const rows = await sql<{ id: number }[]>`
      DELETE FROM recommendation_rules WHERE id = ${id} RETURNING id
    `;
    if (rows.length === 0) throw new ApiError(404, "Aturan tidak ditemukan.");

    return ok({ ok: true, rule_id: id, message: "Aturan rekomendasi dihapus." });
  } catch (error) {
    return errorResponse(error);
  }
}
