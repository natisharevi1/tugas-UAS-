import type { NextRequest } from "next/server";
import { errorResponse, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { Product } from "@/lib/types";
import { validateProductCreate } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Daftar SEMUA produk (termasuk nonaktif) — hanya admin. */
export async function GET() {
  try {
    await requireAdmin();
    const rows = await sql<Product[]>`SELECT * FROM products ORDER BY id ASC`;
    return ok({ products: rows });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Tambah produk baru — hanya admin. */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const input = validateProductCreate(await readJson(request));

    const rows = await sql<Product[]>`
      INSERT INTO products
        (name, brand, category, price, description, skin_types, concerns, ingredients,
         texture, fragrance_free, alcohol_free, popularity, is_active)
      VALUES
        (${input.name}, ${input.brand}, ${input.category}, ${input.price}, ${input.description},
         ${input.skin_types}, ${input.concerns}, ${input.ingredients}, ${input.texture},
         ${input.fragrance_free}, ${input.alcohol_free}, ${input.popularity}, ${input.is_active})
      RETURNING *
    `;
    return ok({ product: rows[0] }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
