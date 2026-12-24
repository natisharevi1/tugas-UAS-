import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok } from "@/lib/api";
import { sql } from "@/lib/db";
import { CATEGORIES, type Category } from "@/lib/labels";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const categoryParam = request.nextUrl.searchParams.get("category");

    if (categoryParam) {
      if (!CATEGORIES.includes(categoryParam as Category)) {
        throw new ApiError(422, "Kategori produk tidak valid.");
      }
      const rows = await sql<Product[]>`
        SELECT * FROM products
        WHERE is_active = true AND category = ${categoryParam}
        ORDER BY popularity DESC, id ASC
      `;
      return ok({ products: rows });
    }

    const rows = await sql<Product[]>`
      SELECT * FROM products
      WHERE is_active = true
      ORDER BY popularity DESC, id ASC
    `;
    return ok({ products: rows });
  } catch (error) {
    return errorResponse(error);
  }
}
