// Pembacaan aturan rekomendasi dari database (dipakai API & halaman hasil).
import { sql } from "./db";
import type { RecommendationRule } from "./types";

type RuleRow = Omit<RecommendationRule, "product_ids"> & {
  product_ids: number[] | null;
};

/**
 * Ambil aturan beserta daftar produknya.
 * `onlyActive = true` dipakai saat menghitung rekomendasi pengguna.
 */
export async function loadRecommendationRules(
  onlyActive = false,
): Promise<RecommendationRule[]> {
  const rows = await sql<RuleRow[]>`
    SELECT
      r.id,
      r.name,
      r.dimension,
      r.value,
      r.bonus::float8 AS bonus,
      r.reason,
      r.is_active,
      r.created_at,
      r.updated_at,
      COALESCE(
        array_agg(rp.product_id ORDER BY rp.product_id)
          FILTER (WHERE rp.product_id IS NOT NULL),
        '{}'
      )::int[] AS product_ids
    FROM recommendation_rules r
    LEFT JOIN recommendation_rule_products rp ON rp.rule_id = r.id
    ${onlyActive ? sql`WHERE r.is_active = true` : sql``}
    GROUP BY r.id
    ORDER BY r.id ASC
  `;

  return rows.map((row) => ({ ...row, product_ids: row.product_ids ?? [] }));
}
