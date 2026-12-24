import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

type TopProduct = { id: number; name: string; brand: string; recommended_count: number };
type RatingRow = {
  id: number;
  name: string;
  brand: string;
  avg_rating: number;
  feedback_count: number;
};
type SkinTypeRow = { skin_type: string; count: number };

/** Statistik untuk dashboard admin (semua dari database, bukan angka tetap). */
export async function GET() {
  try {
    await requireAdmin();

    const [userCount] = await sql<{ count: number }[]>`SELECT COUNT(*)::int AS count FROM users`;
    const [assessmentCount] = await sql<{ count: number }[]>`
      SELECT COUNT(*)::int AS count FROM assessments
    `;
    const [feedbackStats] = await sql<{ count: number; avg_rating: number | null }[]>`
      SELECT COUNT(*)::int AS count, AVG(rating)::float AS avg_rating FROM feedback
    `;

    const topProducts = await sql<TopProduct[]>`
      SELECT p.id, p.name, p.brand, COUNT(r.id)::int AS recommended_count
      FROM recommendations r
      JOIN products p ON p.id = r.product_id
      GROUP BY p.id, p.name, p.brand
      ORDER BY recommended_count DESC, p.name ASC
      LIMIT 5
    `;

    const ratings = await sql<RatingRow[]>`
      SELECT p.id, p.name, p.brand,
             ROUND(AVG(f.rating)::numeric, 2)::float AS avg_rating,
             COUNT(f.id)::int AS feedback_count
      FROM feedback f
      JOIN products p ON p.id = f.product_id
      GROUP BY p.id, p.name, p.brand
      ORDER BY avg_rating DESC, feedback_count DESC, p.name ASC
      LIMIT 8
    `;

    const skinTypes = await sql<SkinTypeRow[]>`
      SELECT skin_type, COUNT(*)::int AS count
      FROM assessments
      GROUP BY skin_type
      ORDER BY count DESC
    `;

    return ok({
      totalUsers: userCount.count,
      totalAssessments: assessmentCount.count,
      totalFeedback: feedbackStats.count,
      avgRating: feedbackStats.avg_rating,
      topProducts,
      ratings,
      skinTypes,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
