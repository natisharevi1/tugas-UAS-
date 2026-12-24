// Menyelaraskan tabel products dengan data/products.json tanpa menghapus data lain
// (pengguna, kuesioner, dan riwayat rekomendasi tetap aman).
// Jalankan: npm run db:products

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL belum diset. Pastikan .env.local ada.");
  process.exit(1);
}

const sql = postgres(databaseUrl, {
  ssl: process.env.DATABASE_SSL === "true" ? "require" : false,
  max: 1,
  prepare: false,
  onnotice: () => {},
});

const products = JSON.parse(await readFile(path.join(root, "data", "products.json"), "utf8"));

let inserted = 0;
let updated = 0;

for (const p of products) {
  const rows = await sql`
    INSERT INTO products
      (id, name, brand, category, price, description, benefits, skin_types, concerns, needs,
       ingredients, texture, fragrance_free, alcohol_free, popularity, image_url, is_active)
    VALUES
      (${p.id}, ${p.name}, ${p.brand}, ${p.category}, ${p.price}, ${p.description},
       ${p.benefits}, ${p.skin_types}, ${p.concerns}, ${p.needs}, ${p.ingredients},
       ${p.texture}, ${p.fragrance_free}, ${p.alcohol_free}, ${p.popularity},
       ${p.image_url}, ${p.is_active})
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      brand = EXCLUDED.brand,
      category = EXCLUDED.category,
      price = EXCLUDED.price,
      description = EXCLUDED.description,
      benefits = EXCLUDED.benefits,
      skin_types = EXCLUDED.skin_types,
      concerns = EXCLUDED.concerns,
      needs = EXCLUDED.needs,
      ingredients = EXCLUDED.ingredients,
      texture = EXCLUDED.texture,
      fragrance_free = EXCLUDED.fragrance_free,
      alcohol_free = EXCLUDED.alcohol_free,
      popularity = EXCLUDED.popularity,
      image_url = EXCLUDED.image_url,
      is_active = EXCLUDED.is_active,
      updated_at = now()
    RETURNING (xmax = 0) AS is_insert
  `;
  if (rows[0]?.is_insert) inserted++;
  else updated++;
}

await sql`SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products))`;

const [{ total }] = await sql`SELECT COUNT(*)::int AS total FROM products`;
console.log(`[ok] produk disinkronkan: ${inserted} baru, ${updated} diperbarui, total ${total}.`);

await sql.end();
