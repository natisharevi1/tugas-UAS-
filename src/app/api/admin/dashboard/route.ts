import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

type Totals = {
  products: number;
  active_products: number;
  users: number;
  assessments: number;
  recommendations: number;
};

type ActivityRow = { date: string; count: number };
type TopProduct = {
  id: number;
  name: string;
  image_url: string;
  recommended_count: number;
};
type RecentRow = {
  id: number;
  user_name: string;
  skin_type: string | null;
  created_at: string;
  item_count: number;
};

/** Statistik dashboard admin — semua dihitung langsung dari database. */
export async function GET() {
  try {
    await requireAdmin();

    const [totals] = await sql<Totals[]>`
      SELECT
        (SELECT COUNT(*)::int FROM products) AS products,
        (SELECT COUNT(*)::int FROM products WHERE is_active = true) AS active_products,
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM assessments) AS assessments,
        (SELECT COUNT(*)::int FROM recommendations) AS recommendations
    `;

    const activity = await sql<ActivityRow[]>`
      SELECT to_char(day, 'YYYY-MM-DD') AS date,
             (SELECT COUNT(*)::int FROM assessments a
              WHERE a.created_at >= day AND a.created_at < day + interval '1 day') AS count
      FROM generate_series(
        date_trunc('day', now()) - interval '6 days',
        date_trunc('day', now()),
        interval '1 day'
      ) AS day
      ORDER BY day ASC
    `;

    const topProducts = await sql<TopProduct[]>`
      SELECT p.id, p.name, p.image_url, COUNT(r.id)::int AS recommended_count
      FROM recommendations r
      JOIN products p ON p.id = r.product_id
      GROUP BY p.id, p.name, p.image_url
      ORDER BY recommended_count DESC, p.name ASC
      LIMIT 5
    `;

    const recent = await sql<RecentRow[]>`
      SELECT a.id, u.name AS user_name, a.skin_type, a.created_at,
             (SELECT COUNT(*)::int FROM recommendations r WHERE r.assessment_id = a.id) AS item_count
      FROM assessments a
      JOIN users u ON u.id = a.user_id
      ORDER BY a.created_at DESC, a.id DESC
      LIMIT 6
    `;

    return ok({ totals, activity, topProducts, recent });
  } catch (error) {
    return errorResponse(error);
  }
}
