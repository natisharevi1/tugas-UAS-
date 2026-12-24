import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { Product } from "@/lib/types";
import { validateProductUpdate, type ProductUpdateInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

function parseProductId(value: string): number {
  if (!/^\d+$/.test(value)) throw new ApiError(400, "ID produk tidak valid.");
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new ApiError(400, "ID produk tidak valid.");
  return id;
}

/** Ubah produk (sebagian atau semua kolom) — hanya admin. */
export async function PATCH(request: NextRequest, context: Params) {
  try {
    await requireAdmin();
    const { id: rawId } = await context.params;
    const id = parseProductId(rawId);
    const input: ProductUpdateInput = validateProductUpdate(await readJson(request));

    const keys = Object.keys(input) as (keyof ProductUpdateInput)[];
    const rows = await sql<Product[]>`
      UPDATE products
      SET ${sql(input, ...keys)}, updated_at = now()
      WHERE id = ${id}
      RETURNING *
    `;
    if (rows.length === 0) throw new ApiError(404, "Produk tidak ditemukan.");
    return ok({ product: rows[0] });
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * Hapus produk — hanya admin.
 * - Belum pernah direkomendasikan/dinilai  -> dihapus permanen.
 * - Sudah punya riwayat rekomendasi/rating  -> hanya dinonaktifkan (is_active = false)
 *   agar riwayat pengguna tetap utuh dan produk tidak muncul lagi di rekomendasi.
 */
export async function DELETE(_request: NextRequest, context: Params) {
  try {
    await requireAdmin();
    const { id: rawId } = await context.params;
    const id = parseProductId(rawId);

    const existing = await sql<{ id: number }[]>`
      SELECT id FROM products WHERE id = ${id} LIMIT 1
    `;
    if (existing.length === 0) throw new ApiError(404, "Produk tidak ditemukan.");

    const refs = await sql<{ total: number }[]>`
      SELECT (
        (SELECT COUNT(*) FROM recommendations WHERE product_id = ${id}) +
        (SELECT COUNT(*) FROM feedback WHERE product_id = ${id})
      )::int AS total
    `;

    if (refs[0].total > 0) {
      const rows = await sql<Product[]>`
        UPDATE products SET is_active = false, updated_at = now()
        WHERE id = ${id} RETURNING id
      `;
      return ok({
        ok: true,
        mode: "deactivated",
        product_id: rows[0].id,
        message:
          "Produk sudah pernah direkomendasikan atau dinilai, jadi hanya dinonaktifkan agar riwayat pengguna tetap utuh.",
      });
    }

    await sql`DELETE FROM products WHERE id = ${id}`;
    return ok({ ok: true, mode: "deleted", product_id: id, message: "Produk dihapus permanen." });
  } catch (error) {
    return errorResponse(error);
  }
}
