# Emina × SkinMatch — Katalog & Rekomendasi Skincare

Aplikasi web **prototipe akademik** untuk UAS mata kuliah *AI dalam Bisnis* (Opsi A).
Pengguna mengisi kuesioner kulit 5 langkah, lalu sistem merekomendasikan **3 produk Emina**
berdasarkan jenis kulit, keluhan, kebutuhan, sensitivitas, dan preferensi tekstur. Setiap produk
dilengkapi alasan sederhana, panduan rutinitas pagi/malam, riwayat, dan perbandingan hasil. Admin
mengelola katalog, pertanyaan kuesioner, dan aturan prioritas produk tanpa mengubah kode.

> **Catatan penting:** ini proyek akademik, **bukan diagnosis medis**, dan **tidak terafiliasi**
> dengan Emina. Foto produk memakai packshot resmi dari situs Emina hanya sebagai materi
> katalog prototipe. Tidak ada keranjang, checkout, atau pembayaran.

## Demo online

- **Aplikasi:** <https://uas-natisha.vercel.app>
- **Kode sumber:** <https://github.com/natisharevi1/UAS-Natisha>
- **Status:** sudah live (Vercel + database Neon), katalog 24 produk dan kuesioner berfungsi.
- Akun demo ada di bagian [Akun demo](#akun-demo).

---

## Fitur

| Peran | Fitur |
|---|---|
| Pengunjung | Katalog 24 produk Emina, pencarian, filter kategori & jenis kulit, halaman detail produk (deskripsi, manfaat, jenis kulit, bahan), daftar & masuk akun |
| Pengguna | Kuesioner 5 langkah (termasuk sensitivitas) dengan progress bar & validasi, hasil 3 rekomendasi + persentase kecocokan + alasan, kartu produk berisi manfaat & jenis kulit yang sesuai, panduan rutinitas pagi/malam, riwayat hasil (terbaru di atas) dengan detail profil, perbandingan dua hasil, ulangi kuesioner, disclaimer |
| Admin | Dashboard (total produk/pengguna/kuesioner/rekomendasi, grafik aktivitas 7 hari, produk sering direkomendasikan, aktivitas terbaru), katalog, kelola produk (tambah/ubah/hapus/cari/filter/unggah gambar), kelola kuesioner (tambah/ubah/hapus/urutkan pertanyaan & pilihan, atur bobot), kelola aturan prioritas produk (tambah/ubah/hapus, pilih produk terkait) |
| Umum | Sesi login aman (cookie HttpOnly), validasi input di server, pengecekan kepemilikan data, tampilan responsif, loading/empty/error state, notifikasi sukses, konfirmasi hapus |

### Cara AI bekerja (ringkas)

1. **Filter wajib**: hanya produk aktif yang cocok dengan jenis kulit pengguna.
2. **Skor aturan** dari atribut nyata produk: jenis kulit (bobot 2), setiap keluhan yang cocok
   (bobot 3, maksimal 3 keluhan), kebutuhan skincare (bobot 3), sensitivitas tinggi (bobot 2 untuk
   produk bebas parfum), dan tekstur (bobot 1).
3. **Bonus aturan admin** ditambahkan bila jawaban pengguna memenuhi aturan (mis. jerawat atau
   kulit berminyak). Bonus tidak bisa melewati filter jenis kulit dan totalnya dibatasi 6 poin.
4. Skor dinormalisasi terhadap skor maksimum profil → **persentase kecocokan**.
5. Ambil 3 teratas; seri dipecah dengan popularitas lalu id (deterministik, tanpa `Math.random`).
6. Bila semua skor 0 → mode `popular_fallback`; bila katalog kosong → mode `no_candidate`.
7. Semua logika ada di `src/lib/recommender.ts`; API dan skrip evaluasi memanggil fungsi yang sama.

---

## Teknologi

- **Next.js 16.5.3** (App Router, TypeScript strict), **React 19**, **Tailwind CSS v4**
- **`lucide-react`** untuk ikon
- **PostgreSQL** + driver **`postgres`** (postgres.js, query parameterized)
- **`bcryptjs`** (hash password) dan **`jose`** (JWT HS256 di cookie `sm_session`, HttpOnly)
- **`tsx`** untuk `npm run eval`
- Tanpa layanan berbayar dan tanpa API model AI eksternal

Struktur folder:

```text
loreal-skinmatch/                 # nama folder lama, isi sudah Emina × SkinMatch
├─ db/schema.sql                  # users, products, quiz_questions, assessments, recommendations, feedback, recommendation_rules, recommendation_rule_products
├─ data/products.json             # 24 produk Emina
├─ data/quiz-questions.json       # 5 pertanyaan kuesioner bawaan
├─ data/recommendation-rules.json # 4 aturan prioritas bawaan
├─ data/eval_profiles.json        # 60 profil lama (tidak dipakai skrip evaluasi saat ini)
├─ public/products/               # packshot produk
├─ scripts/init-db.mjs            # buat ulang tabel + seed
├─ scripts/migrate-features.mjs   # migrasi aman untuk fitur baru (tanpa hapus data)
├─ scripts/eval-recommender.ts    # evaluasi rule-based vs baseline popularitas
├─ src/app/(site)/                # halaman pengguna: katalog, produk/[id], kuesioner, hasil/[id], riwayat, login, register
├─ src/app/admin/                 # dashboard, katalog, produk, kuesioner, aturan
├─ src/app/api/                   # route handler JSON
├─ src/components/                # Navbar, Footer, ProductCard, RecommendationCard, RoutineGuide, ComparePanel, RuleProductPicker, dll.
└─ src/lib/                       # recommender.ts, rules.ts, routine.ts, quiz-config.ts, db.ts, auth.ts, validation.ts, labels.ts, types.ts
```

---

## Menjalankan di Lokal

### 1. Prasyarat

- Node.js LTS (dites dengan v26.15.1) + npm
- PostgreSQL (dites dengan 18.7 di `127.0.0.1:55432`)

### 2. Environment

Salin `.env.example` menjadi `.env.local`, lalu sesuaikan:

```dotenv
DATABASE_URL=postgresql://postgres@127.0.0.1:55432/postgres
DATABASE_SSL=false
SESSION_SECRET=ganti-dengan-string-acak-panjang-minimal-32-karakter
COOKIE_SECURE=false
```

`.env.local` ada di `.gitignore` — **jangan pernah di-commit**.

### 3. Pasang, siapkan database, jalankan

```powershell
npm install
npm run db:init        # PERINGATAN: menghapus & membuat ulang tabel, seed 24 produk, 5 pertanyaan, 4 aturan, 2 akun demo
npm run dev            # http://localhost:3000
```

Untuk database yang **sudah berisi data**, jangan jalankan `db:init`. Gunakan migrasi aman:

```powershell
npm run db:migrate     # tambah tabel/kolom fitur baru tanpa menghapus data
```

Perintah lain:

```powershell
npm run build          # build produksi
npm run start          # jalankan hasil build
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run eval           # evaluasi rekomendasi vs baseline popularitas
npm run db:products    # sinkronkan katalog dari data/products.json tanpa menghapus data lain
npm run smoke          # uji asap 9 pemeriksaan; tambahkan URL untuk menguji hasil deploy
                       # contoh: npm run smoke -- https://uas-natisha.vercel.app
```

### Akun demo

| Peran | Email | Password |
|---|---|---|
| Admin | `admin@skinmatch.demo` | `admin1234` |
| Pengguna | `user@skinmatch.demo` | `user1234` |

---

## Halaman

| URL | Keterangan |
|---|---|
| `/` | Katalog + hero, pencarian, filter kategori & jenis kulit |
| `/produk/[id]` | Detail produk |
| `/kuesioner` | Kuesioner 5 langkah |
| `/hasil/[id]` | Hasil rekomendasi + panduan rutinitas (hanya pemilik atau admin) |
| `/riwayat` | Riwayat kuesioner pengguna + panel perbandingan dua hasil |
| `/login`, `/register` | Autentikasi |
| `/admin` | Dashboard admin |
| `/admin/katalog` | Katalog (tampilan baca) |
| `/admin/produk` | Kelola produk |
| `/admin/kuesioner` | Kelola pertanyaan kuesioner |
| `/admin/aturan` | Kelola aturan prioritas produk |

`/quiz` dan `/produk` dipertahankan sebagai redirect agar tautan lama tetap jalan.

---

## Hasil Evaluasi

`npm run eval` — 20 kombinasi profil dummy (20 dinilai), ground truth dummy:

```text
Model (rule-based)  precision@3 = 0.967  recall@3 = 0.445  hard-filter pass = 100.0%
Baseline (populer)  precision@3 = 0.400  recall@3 = 0.174
Fallback popular_fallback: 0 dari 20 profil
Jumlah aturan bonus: 4 (dari data/recommendation-rules.json)
```

Angka berasal dari output nyata `npm run eval`; rincian ada di `docs/PENGUJIAN.md`.

---

## Catatan Teknis

- Gambar hasil unggahan admin disimpan di `public/products/` dan disajikan lewat
  `/api/uploads/<nama-file>` karena `next start` hanya menyajikan isi `public/` yang ada saat
  server dinyalakan. Di hosting serverless (mis. Vercel) folder ini sementara — untuk produksi,
  gunakan kolom **URL gambar**.
- `feedback` masih ada di schema demi kompatibilitas, tetapi fitur rating sudah dihapus dari UI
  dan API.
- Panduan kerja agen ada di `AGENTS.md`; catatan pengujian di `docs/PENGUJIAN.md` dan
  `docs/AGENT_LOG.md`.

---

## Batasan yang Diketahui

1. Prototipe akademik: **bukan diagnosis medis** dan **tidak terafiliasi** dengan Emina.
2. Upload gambar admin disimpan di filesystem; di Vercel file bisa hilang setelah redeploy.
   Untuk produksi gunakan kolom **URL gambar**.
3. Katalog berisi 24 produk: 13 pembersih, 6 pelembap, 5 tabir surya. Toner, serum, dan masker
   belum dimasukkan karena listing resmi yang terverifikasi belum lengkap. Chip kategori tetap
   tampil dan menampilkan keadaan kosong (bukan galat).
4. Evaluasi AI memakai ground truth dummy, sehingga mengukur konsistensi internal sistem, bukan
   kepuasan pengguna nyata.
5. Fitur rating 1–5 sudah dihapus dari UI/API; tabel `feedback` hanya tersisa di schema.

Rincian lengkap: `docs/PENGUJIAN.md` §6.
