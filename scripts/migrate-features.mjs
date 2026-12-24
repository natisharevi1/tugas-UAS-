// Migrasi fitur baru TANPA menghapus data yang sudah ada.
// - Membuat tabel aturan rekomendasi + relasi produk.
// - Menambah nilai dimensi `sensitivity` pada quiz_questions.
// - Menambahkan pertanyaan sensitivitas dan menggeser tekstur ke langkah 5.
// - Mengisi contoh aturan rekomendasi bila tabel masih kosong.
// Jalankan: npm run db:migrate   (aman dijalankan berulang)

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL belum diset. Pastikan file .env.local ada.");
  process.exit(1);
}

const sql = postgres(databaseUrl, {
  ssl: process.env.DATABASE_SSL === "true" ? "require" : false,
  max: 1,
  prepare: false,
  onnotice: () => {},
});

async function counts() {
  const [row] = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM users) AS users,
      (SELECT COUNT(*)::int FROM products) AS products,
      (SELECT COUNT(*)::int FROM quiz_questions) AS quiz_questions,
      (SELECT COUNT(*)::int FROM assessments) AS assessments,
      (SELECT COUNT(*)::int FROM recommendations) AS recommendations
  `;
  return row;
}

async function main() {
  const before = await counts();
  console.log("[sebelum]", JSON.stringify(before));

  // 1) Tabel aturan rekomendasi
  await sql`
    CREATE TABLE IF NOT EXISTS recommendation_rules (
      id          SERIAL PRIMARY KEY,
      name        TEXT NOT NULL,
      dimension   TEXT NOT NULL CHECK (dimension IN ('skin_type', 'concern', 'need', 'texture', 'sensitivity')),
      value       TEXT NOT NULL,
      bonus       NUMERIC(4,2) NOT NULL DEFAULT 1 CHECK (bonus >= 0 AND bonus <= 5),
      reason      TEXT NOT NULL DEFAULT '',
      is_active   BOOLEAN NOT NULL DEFAULT true,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS recommendation_rule_products (
      rule_id    INTEGER NOT NULL REFERENCES recommendation_rules (id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products (id) ON DELETE CASCADE,
      PRIMARY KEY (rule_id, product_id)
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_rule_products_product
    ON recommendation_rule_products (product_id)
  `;
  console.log("[ok] tabel recommendation_rules & recommendation_rule_products siap.");

  // 2) Nilai dimensi `sensitivity`
  await sql`ALTER TABLE quiz_questions DROP CONSTRAINT IF EXISTS quiz_questions_dimension_check`;
  await sql`
    ALTER TABLE quiz_questions
    ADD CONSTRAINT quiz_questions_dimension_check
    CHECK (dimension IN ('skin_type', 'concern', 'need', 'sensitivity', 'texture', 'info'))
  `;
  console.log("[ok] constraint dimensi kuesioner diperbarui.");

  // 3) Pertanyaan sensitivitas + urutan tekstur
  const quiz = JSON.parse(
    await readFile(path.join(root, "data", "quiz-questions.json"), "utf8"),
  );
  const sensitivity = quiz.find((question) => question.key === "sensitivity");
  if (sensitivity) {
    await sql`
      INSERT INTO quiz_questions
        (key, step, title, help, type, dimension, weight, max_select, options, is_active)
      VALUES
        (${sensitivity.key}, ${sensitivity.step}, ${sensitivity.title}, ${sensitivity.help},
         ${sensitivity.type}, ${sensitivity.dimension}, ${sensitivity.weight},
         ${sensitivity.max_select}, ${sql.json(sensitivity.options)}, ${sensitivity.is_active})
      ON CONFLICT (key) DO UPDATE SET
        step = EXCLUDED.step,
        title = EXCLUDED.title,
        help = EXCLUDED.help,
        type = EXCLUDED.type,
        dimension = EXCLUDED.dimension,
        weight = EXCLUDED.weight,
        max_select = EXCLUDED.max_select,
        options = EXCLUDED.options,
        is_active = EXCLUDED.is_active,
        updated_at = now()
    `;
  }
  const texture = quiz.find((question) => question.key === "texture_pref");
  if (texture) {
    await sql`
      UPDATE quiz_questions SET step = ${texture.step}, updated_at = now()
      WHERE key = ${texture.key}
    `;
  }
  console.log("[ok] pertanyaan sensitivitas ditambahkan; tekstur menjadi langkah 5.");

  // 4) Contoh aturan (hanya bila tabel masih kosong)
  const rules = JSON.parse(
    await readFile(path.join(root, "data", "recommendation-rules.json"), "utf8"),
  );
  const [{ total }] = await sql`
    SELECT COUNT(*)::int AS total FROM recommendation_rules
  `;
  if (total === 0) {
    for (const rule of rules) {
      const inserted = await sql`
        INSERT INTO recommendation_rules (name, dimension, value, bonus, reason, is_active)
        VALUES (${rule.name}, ${rule.dimension}, ${rule.value}, ${rule.bonus},
                ${rule.reason}, ${rule.is_active ?? true})
        RETURNING id
      `;
      await sql`
        INSERT INTO recommendation_rule_products ${sql(
          rule.product_ids.map((productId) => ({
            rule_id: inserted[0].id,
            product_id: productId,
          })),
          "rule_id",
          "product_id",
        )}
      `;
    }
    console.log(`[ok] ${rules.length} contoh aturan rekomendasi dimasukkan.`);
  } else {
    console.log(`[lewati] tabel aturan sudah berisi ${total} aturan (tidak ditimpa).`);
  }

  const after = await counts();
  console.log("[sesudah]", JSON.stringify(after));
  const safe =
    before.users === after.users &&
    before.products === after.products &&
    before.assessments === after.assessments &&
    before.recommendations === after.recommendations;
  console.log(`[verifikasi] data lama utuh: ${safe ? "YA" : "TIDAK"}`);
  if (!safe) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error("[gagal] migrate:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sql.end({ timeout: 5 });
  });
