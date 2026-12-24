// Membuat ulang tabel + mengisi data dummy (produk, akun demo).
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
  await sql`
    INSERT INTO users (name, email, password_hash, role) VALUES
      ('Admin Demo', 'admin@skinmatch.demo', ${adminHash}, 'admin'),
      ('Pengguna Demo', 'user@skinmatch.demo', ${userHash}, 'user')
  `;
  console.log("[ok] 2 akun demo dibuat: admin@skinmatch.demo, user@skinmatch.demo");

  // 3) Produk dummy dari data/products.json
  const products = JSON.parse(await readFile(path.join(root, "data", "products.json"), "utf8"));
  for (const p of products) {
    await sql`
      INSERT INTO products
        (id, name, brand, category, price, description, skin_types, concerns, ingredients,
         texture, fragrance_free, alcohol_free, popularity, is_active)
      VALUES
        (${p.id}, ${p.name}, ${p.brand}, ${p.category}, ${p.price}, ${p.description},
         ${p.skin_types}, ${p.concerns}, ${p.ingredients}, ${p.texture},
         ${p.fragrance_free}, ${p.alcohol_free}, ${p.popularity}, true)
    `;
  }
  await sql`SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products))`;
  console.log(`[ok] ${products.length} produk dummy dimasukkan.`);

  // 4) Teks kuesioner awal (bisa diubah admin lewat /admin/kuesioner)
  const quizQuestions = JSON.parse(
    await readFile(path.join(root, "data", "quiz-questions.json"), "utf8"),
  );
  for (const q of quizQuestions) {
    await sql`
      INSERT INTO quiz_questions (key, step, title, help, options)
      VALUES (${q.key}, ${q.step}, ${q.title}, ${q.help}, ${sql.json(q.options)})
    `;
  }
  console.log(`[ok] ${quizQuestions.length} pertanyaan kuesioner dimasukkan.`);

  // 5) Verifikasi
  const [{ products: productCount }] = await sql`SELECT COUNT(*)::int AS products FROM products`;
  const [{ users: userCount }] = await sql`SELECT COUNT(*)::int AS users FROM users`;
  const [{ quiz: quizCount }] = await sql`SELECT COUNT(*)::int AS quiz FROM quiz_questions`;
  const tables = await sql`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' ORDER BY table_name
  `;
  console.log("[verifikasi] tabel :", tables.map((t) => t.table_name).join(", "));
  console.log(
    `[verifikasi] produk : ${productCount}, pengguna : ${userCount}, pertanyaan kuesioner : ${quizCount}`,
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
