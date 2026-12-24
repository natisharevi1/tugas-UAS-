// Membuat ulang tabel + mengisi data dummy (produk, akun demo, pertanyaan kuesioner).
// Jalankan: npm run db:init   (membaca DATABASE_URL dari .env.local)

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL belum diset. Pastikan file .env.local ada lalu jalankan: npm run db:init");
  process.exit(1);
}
const useSsl = process.env.DATABASE_SSL === "true";

const sql = postgres(databaseUrl, {
  ssl: useSsl ? "require" : false,
  max: 1,
  prepare: false,
  onnotice: () => {},
});

async function main() {
  // 1) Buat tabel dari db/schema.sql
  const schema = await readFile(path.join(root, "db", "schema.sql"), "utf8");
  const tanpaKomentar = schema
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  const statements = tanpaKomentar
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const statement of statements) {
    await sql.unsafe(statement);
  }
  console.log(`[ok] ${statements.length} perintah SQL dijalankan (tabel dibuat ulang).`);

  // 2) Akun demo (password dummy, di-hash bcrypt)
  const adminHash = await bcrypt.hash("admin1234", 10);
  const userHash = await bcrypt.hash("user1234", 10);
  const users = await sql`
    INSERT INTO users (name, email, password_hash, role) VALUES
      ('Admin Emina', 'admin@skinmatch.demo', ${adminHash}, 'admin'),
      ('Pengguna Demo', 'user@skinmatch.demo', ${userHash}, 'user')
    RETURNING id, email
  `;
  console.log("[ok] 2 akun demo dibuat: admin@skinmatch.demo, user@skinmatch.demo");

  // 3) Produk dari data/products.json
  const products = JSON.parse(await readFile(path.join(root, "data", "products.json"), "utf8"));
  for (const p of products) {
    await sql`
      INSERT INTO products
        (id, name, brand, category, price, description, benefits, skin_types, concerns, needs,
         ingredients, texture, fragrance_free, alcohol_free, popularity, image_url, is_active)
      VALUES
        (${p.id}, ${p.name}, ${p.brand}, ${p.category}, ${p.price}, ${p.description},
         ${p.benefits ?? []}, ${p.skin_types}, ${p.concerns}, ${p.needs ?? []},
         ${p.ingredients}, ${p.texture}, ${p.fragrance_free}, ${p.alcohol_free},
         ${p.popularity}, ${p.image_url ?? ""}, ${p.is_active ?? true})
    `;
  }
  await sql`SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products))`;
  console.log(`[ok] ${products.length} produk Emina dimasukkan.`);

  // 4) Pertanyaan kuesioner awal (bisa dikelola admin lewat /admin/kuesioner)
  const quizQuestions = JSON.parse(
    await readFile(path.join(root, "data", "quiz-questions.json"), "utf8"),
  );
  for (const q of quizQuestions) {
    await sql`
      INSERT INTO quiz_questions
        (key, step, title, help, type, dimension, weight, max_select, options, is_active)
      VALUES
        (${q.key}, ${q.step}, ${q.title}, ${q.help}, ${q.type}, ${q.dimension},
         ${q.weight}, ${q.max_select}, ${sql.json(q.options)}, ${q.is_active ?? true})
    `;
  }
  console.log(`[ok] ${quizQuestions.length} pertanyaan kuesioner dimasukkan.`);

  // 4b) Contoh aturan rekomendasi (bisa dikelola admin lewat /admin/kuesioner)
  const rules = JSON.parse(
    await readFile(path.join(root, "data", "recommendation-rules.json"), "utf8"),
  );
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

  // 5) Contoh riwayat kuesioner (DATA DUMMY) agar dashboard tidak kosong.
  const demoUser = users.find((user) => user.email === "user@skinmatch.demo");
  if (demoUser) {
    const samples = [
      {
        answers: {
          skin_type: "oily",
          concerns: ["acne", "oiliness"],
          need: "acne_care",
          texture_pref: "gel",
        },
        skin_type: "oily",
        concerns: ["acne", "oiliness"],
        texture_pref: "gel",
        ageDays: 1,
        productIds: [5, 7, 9],
      },
      {
        answers: {
          skin_type: "combination",
          concerns: ["dullness", "dark_spots"],
          need: "brightening",
          texture_pref: "light",
        },
        skin_type: "combination",
        concerns: ["dullness", "dark_spots"],
        texture_pref: "light",
        ageDays: 4,
        productIds: [3, 11, 1],
      },
      {
        answers: {
          skin_type: "sensitive",
          concerns: ["redness", "dryness"],
          need: "soothing",
          texture_pref: "gel",
        },
        skin_type: "sensitive",
        concerns: ["redness", "dryness"],
        texture_pref: "gel",
        ageDays: 9,
        productIds: [9, 10, 11],
      },
    ];

    for (const sample of samples) {
      const inserted = await sql`
        INSERT INTO assessments
          (user_id, answers, skin_type, concerns, texture_pref, result_mode, created_at)
        VALUES
          (${demoUser.id}, ${sql.json(sample.answers)}, ${sample.skin_type}, ${sample.concerns},
           ${sample.texture_pref}, 'rule_match', now() - (${sample.ageDays} || ' days')::interval)
        RETURNING id
      `;
      const assessmentId = inserted[0].id;
      for (const [index, productId] of sample.productIds.entries()) {
        await sql`
          INSERT INTO recommendations (assessment_id, product_id, score, rank, reasons)
          VALUES (${assessmentId}, ${productId}, ${0.9 - index * 0.1}, ${index + 1},
                  ${["Sesuai profil kulit dan kebutuhan", "Banyak dipilih pengguna Emina"]})
        `;
      }
    }
    console.log("[ok] 3 contoh riwayat kuesioner dummy dimasukkan.");
  }

  // 6) Verifikasi
  const [{ products: productCount }] = await sql`SELECT COUNT(*)::int AS products FROM products`;
  const [{ users: userCount }] = await sql`SELECT COUNT(*)::int AS users FROM users`;
  const [{ quiz: quizCount }] = await sql`SELECT COUNT(*)::int AS quiz FROM quiz_questions`;
  const [{ assessments: assessmentCount }] = await sql`
    SELECT COUNT(*)::int AS assessments FROM assessments
  `;
  const tables = await sql`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' ORDER BY table_name
  `;
  console.log("[verifikasi] tabel :", tables.map((t) => t.table_name).join(", "));
  console.log(
    `[verifikasi] produk : ${productCount}, pengguna : ${userCount}, pertanyaan : ${quizCount}, kuesioner : ${assessmentCount}`,
  );
}

main()
  .catch((error) => {
    console.error("[gagal] init-db:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sql.end({ timeout: 5 });
  });
