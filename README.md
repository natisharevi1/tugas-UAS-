# SkinMatch L'Oréal — Rekomendasi Skincare Personal

Aplikasi web **prototipe akademik** untuk UAS mata kuliah *AI dalam Bisnis* (Opsi A).
Pengguna mengisi kuesioner kulit 7 langkah, lalu sistem merekomendasikan **3 produk** yang paling
sesuai memakai **cosine similarity** antara jawaban pengguna dan atribut produk. Admin dapat
mengelola katalog produk dan melihat dashboard statistik.

> **Catatan penting:** ini proyek akademik, **bukan diagnosis medis**, dan **tidak terafiliasi**
> dengan L'Oréal. Semua nama produk, merek, harga, akun, dan rating adalah **data dummy/fiktif**
> untuk simulasi. Nama merek dipakai hanya sebagai konteks katalog simulasi.

---

## Fitur

| Peran | Fitur |
|---|---|
| Pengunjung | Landing page, katalog produk dengan filter kategori & pencarian, daftar akun, login (termasuk tombol isi otomatis akun demo) |
| Pengguna | Kuesioner 7 langkah (jenis kulit, keluhan, sensitivitas, budget, tekstur, preferensi bebas parfum, riwayat iritasi), hasil 3 rekomendasi + skor kemiripan + alasan, riwayat kuesioner, rating bintang 1–5 untuk produk yang direkomendasikan |
| Admin | Dashboard statistik (total pengguna, kuesioner, rating, rata-rata rating, produk terpopuler, sebaran jenis kulit), kelola produk (tambah, ubah, aktif/nonaktifkan, hapus), kelola teks kuesioner (judul, penjelasan, label pilihan). Admin tidak mengisi kuesioner; menunya tidak tampil dan API menolak dengan 403 |
| Umum | Sesi login aman (cookie HttpOnly), validasi input di server, pengecekan kepemilikan data, tampilan responsif dengan palet krem–emas, kartu beranda yang menjelaskan alur AI, dan pita statistik berisi angka evaluasi nyata |

### Cara AI bekerja (ringkas)

1. **Filter wajib**: produk aktif, harga ≤ budget, jenis kulit cocok, dan bebas parfum bila
   diminta/dibutuhkan (preferensi bebas parfum, sensitivitas tinggi, atau pernah iritasi).
2. **Vektor 10 dimensi**: keluhan (8 kemungkinan, bobot 3), bebas alkohol (bobot 1,5 bila sensitivitas
   tinggi/iritasi), tekstur ringan (bobot 1 bila diminta).
3. **Cosine similarity berbobot** antara vektor pengguna dan vektor tiap produk kandidat.
4. Ambil 3 teratas (tie-break: popularitas lalu id). Bila semua skor 0 → mode `popular_fallback`
   (urut popularitas). Bila tidak ada kandidat → mode `no_candidate`.
5. Semua logika ada di satu file: `src/lib/recommender.ts` (tanpa API berbayar, deterministik).

---

## Teknologi

- **Next.js 16.5.3** (App Router, TypeScript strict), **React 19**, **Tailwind CSS v4**
- **PostgreSQL** + driver **`postgres`** (postgres.js, tagged template / parameterized query)
- **`bcryptjs`** (hash password) dan **`jose`** (JWT HS256 di cookie `sm_session`, HttpOnly)
- **`tsx`** untuk skrip evaluasi `npm run eval`
- Tanpa layanan berbayar; tanpa API model AI eksternal.

Struktur folder:

```text
loreal-skinmatch/
├─ db/schema.sql                 # 6 tabel: users, products, quiz_questions, assessments, recommendations, feedback
├─ data/products.json            # 24 produk dummy
├─ data/eval_profiles.json       # 60 profil uji dummy untuk evaluasi
├─ scripts/init-db.mjs           # buat ulang tabel + seed produk & akun demo
├─ scripts/eval-recommender.ts   # evaluasi cosine vs baseline popularitas
├─ src/app/                      # halaman (page.tsx) + API (api/**/route.ts)
├─ src/components/               # Navbar, Footer, ProductCard, RatingStars, Alert, EmptyState, AdminProductForm
├─ src/lib/                      # recommender.ts (AI), db.ts, auth.ts, validation.ts, labels.ts, api.ts, types.ts
├─ docs/                         # PRD, DESIGN, RENCANA, AGENT_LOG, PENGUJIAN, screenshots/
└─ .env.example
```

---

## Menjalankan di Lokal

### 1. Prasyarat

- Node.js LTS (dites dengan v26.15.1) + npm
- PostgreSQL yang bisa diakses (dites dengan PostgreSQL 18.7, user `postgres`, port `55432`)

### 2. Environment

Salin `.env.example` menjadi `.env.local`, lalu sesuaikan:

```dotenv
DATABASE_URL=postgresql://postgres@127.0.0.1:55432/postgres
DATABASE_SSL=false
SESSION_SECRET=ganti-dengan-string-acak-panjang-minimal-32-karakter
COOKIE_SECURE=false
```

`.env.local` masuk `.gitignore` — **jangan pernah di-commit**. Untuk database cloud yang memakai
SSL (Neon/Supabase), isi `DATABASE_SSL=true`. Di produksi HTTPS, isi `COOKIE_SECURE=true`.

### 3. Pasang, siapkan database, jalankan

```powershell
npm install
npm run db:init        # PERINGATAN: menghapus & membuat ulang semua tabel, lalu seed 24 produk + 2 akun demo
npm run dev            # http://localhost:3000
```

Perintah lain:

```powershell
npm run build          # build produksi
npm run start          # jalankan hasil build
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run eval           # evaluasi rekomendasi (cosine vs baseline popularitas)
```

### 4. Akun demo

| Peran | Email | Password |
|---|---|---|
| Admin | `admin@skinmatch.demo` | `admin1234` |
| Pengguna | `user@skinmatch.demo` | `user1234` |

Di halaman `/login` tersedia tombol **Isi otomatis** untuk mengisi kredensial demo.

---

## Hasil Evaluasi AI (nyata, dari `npm run eval`)

Dijalankan atas 60 profil dummy × 24 produk dummy; label relevan dihitung dengan aturan
deterministik dari atribut produk yang sama (ground truth dummy, jadi ini mengukur konsistensi
internal sistem, bukan kepuasan pengguna nyata). Detail di `docs/PENGUJIAN.md`.

| Metode | precision@3 | recall@3 |
|---|---|---|
| **Model cosine similarity** | **0.956** | **0.638** |
| Baseline (produk paling populer yang lolos filter) | 0.561 | 0.379 |

- Semua 180 item yang direkomendasikan lolos hard filter (100%).
- Mode fallback `popular_fallback`: 0 dari 60 profil. Target precision@3 ≥ 0.80 **tercapai**.
- Keterbatasan yang diketahui: katalog dummy belum punya produk untuk keluhan jerawat pada kulit
  sensitif; 8 dari 60 profil (N07, D01, D04, D12, S02, S03, S07, S14) precision@3 = 0.667 karena
  profil tersebut hanya punya 2 produk relevan di katalog dummy.

---

## Alur Halaman

| Halaman | Keterangan |
|---|---|
| `/` | Landing page + penjelasan cara kerja |
| `/produk` | Katalog publik (filter kategori, pencarian) |
| `/register`, `/login` | Daftar dan masuk |
| `/quiz` | Kuesioner 7 langkah (perlu login; admin ditolak) |
| `/hasil/[id]` | Hasil 3 rekomendasi, skor, alasan, rating (hanya pemilik; admin boleh melihat) |
| `/riwayat` | Riwayat kuesioner milik pengguna yang login (menu admin disembunyikan) |
| `/admin` | Dashboard statistik (khusus admin) |
| `/admin/produk` | Kelola produk: tambah, ubah, aktif/nonaktifkan, hapus (khusus admin) |
| `/admin/kuesioner` | Kelola teks 7 pertanyaan & label pilihan (khusus admin) |

API utama: `POST /api/auth/register|login|logout`, `GET /api/auth/me`, `GET /api/products`,
`GET|POST /api/assessments`, `GET /api/assessments/[id]`, `POST /api/feedback`,
`GET /api/quiz-questions`, `GET|PUT /api/admin/quiz-questions`, `GET /api/admin/dashboard`,
`GET|POST /api/admin/products`, `PATCH|DELETE /api/admin/products/[id]`.

---

## Deploy Online (belum dilakukan — menunggu akun mahasiswa)

1. **Database (Neon, gratis):** buat project → salin connection string (dengan `?sslmode=require`) →
   jalankan `init-db.mjs` sekali dengan `DATABASE_URL` Neon dan `DATABASE_SSL=true`:
   `$env:DATABASE_URL="..."; $env:DATABASE_SSL="true"; node --env-file=.env.local scripts/init-db.mjs`.
2. **GitHub:** buat repo kosong, lalu dari folder proyek:
   `git remote add origin <url-repo>`, `git push -u origin main`.
3. **Vercel:** import repo GitHub → tambahkan Environment Variables:
   `DATABASE_URL`, `DATABASE_SSL=true`, `SESSION_SECRET` (≥ 32 karakter acak), `COOKIE_SECURE=true`
   → Deploy.
4. **Smoke test URL publik:** buka `/`, `/produk`, login admin & pengguna demo, isi kuesioner,
   cek hasil, rating, dashboard admin.
5. Catat URL publik, hasil smoke test, dan kendala di `docs/AGENT_LOG.md` serta `README.md`.

> Jangan menaruh nilai `SESSION_SECRET` atau connection string asli di repo — cukup diatur di
> dashboard Vercel/Neon.

---

## Keamanan & Batasan

- Password di-hash `bcryptjs` (10 rounds); API tidak pernah mengembalikan `password_hash`.
- Cookie sesi `HttpOnly`, `SameSite=Lax`, `Secure` di produksi, berlaku 7 hari.
- Semua input divalidasi di server (HTTP 422 + pesan Bahasa Indonesia); query SQL memakai tagged
  template postgres.js (parameterized); role dan kepemilikan data dicek di server (401/403).
- Data dummy saja — jangan masukkan data pribadi asli.
- Ini bukan alat medis; untuk keluhan kulit serius konsultasikan ke dokter.

## Kredit

Dibuat untuk UAS *AI dalam Bisnis* (Opsi A) dengan bantuan AI coding agent; riwayat kerja lengkap
ada di `docs/AGENT_LOG.md`.
