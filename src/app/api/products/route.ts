import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok } from "@/lib/api";
import { sql } from "@/lib/db";
import { CATEGORIES, SKIN_TYPES, type Category, type SkinType } from "@/lib/labels";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Katalog publik: hanya produk aktif. Filter opsional kategori dan jenis kulit. */
export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const category = params.get("category");
    const skin = params.get("skin");

    if (category && !CATEGORIES.includes(category as Category)) {
      throw new ApiError(422, "Kategori produk tidak valid.");
    }
    if (skin && !SKIN_TYPES.includes(skin as SkinType)) {
      throw new ApiError(422, "Jenis kulit tidak valid.");
    }

    const rows = await sql<Product[]>`
      SELECT * FROM products
      WHERE is_active = true
        ${category ? sql`AND category = ${category}` : sql``}
        ${skin ? sql`AND ${skin} = ANY(skin_types)` : sql``}
      ORDER BY popularity DESC, id ASC
    `;
    return ok({ products: rows });
  } catch (error) {
    return errorResponse(error);
  }
}
