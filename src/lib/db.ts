// Koneksi database (PostgreSQL). Driver: postgres.js (tagged template = parameterized).
// Lokal (pengembangan): PostgreSQL portable. Online (Vercel): Neon/Supabase -> DATABASE_SSL=true.

import postgres from "postgres";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres@127.0.0.1:55432/postgres";

const useSsl = process.env.DATABASE_SSL === "true";

const globalForSql = globalThis as unknown as {
  __skinmatchSql?: ReturnType<typeof postgres>;
};

export const sql =
  globalForSql.__skinmatchSql ??
  postgres(connectionString, {
    ssl: useSsl ? "require" : false,
    prepare: false, // aman untuk connection pooler (Neon/Supabase mode transaksi)
    max: 5,
    idle_timeout: 20,
    connect_timeout: 15,
  });

// Saat development, simpan koneksi di global agar hot-reload tidak membuat koneksi baru terus.
if (process.env.NODE_ENV !== "production") {
  globalForSql.__skinmatchSql = sql;
}
