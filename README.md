# Emina × SkinMatch — Katalog & Rekomendasi Skincare

Aplikasi web **prototipe akademik** untuk UAS mata kuliah *AI dalam Bisnis* (Opsi A).
Pengguna mengisi kuesioner kulit 4 langkah, lalu sistem merekomendasikan **3 produk Emina**
berdasarkan jenis kulit, keluhan, kebutuhan, dan preferensi tekstur. Admin mengelola katalog
produk dan pertanyaan kuesioner (termasuk bobot dan urutan) tanpa mengubah kode.

> **Catatan penting:** ini proyek akademik, **bukan diagnosis medis**, dan **tidak terafiliasi**
> dengan Emina. Foto produk memakai packshot resmi dari situs Emina hanya sebagai materi
> katalog prototipe. Tidak ada keranjang, checkout, atau pembayaran.

---

## Fitur

| Peran | Fitur |
|---|---|
| Pengunjung | Katalog 24 produk Emina, pencarian, filter kategori & jenis kulit, halaman detail produk (deskripsi, manfaat, jenis kulit, bahan), daftar & masuk akun |
| Pengguna | Kuesioner 4 langkah dengan progress bar & validasi, hasil 3 rekomendasi + persentase kecocokan + alasan, riwayat hasil (terbaru di atas), halaman detail hasil, ulangi kuesioner, disclaimer |
| Admin | Dashboard (total produk/pengguna/kuesioner/rekomendasi, grafik aktivitas 7 hari, produk sering direkomendasikan, aktivitas terbaru), katalog, kelola produk (tambah/ubah/hapus/cari/filter/unggah gambar), kelola kuesioner (tambah/ubah/hapus/urutkan pertanyaan & pilihan, atur bobot) |
| Umum | Sesi login aman (cookie HttpOnly), validasi input di server, pengecekan kepemilikan data, tampilan responsif, loading/empty/error state, notifikasi sukses, konfirmasi hapus |

### Cara AI bekerja (ringkas)

1. **Filter wajib**: hanya produk aktif yang cocok dengan jenis kulit pengguna.
2. **Skor aturan** dari atribut nyata produk: jenis kulit (bobot 2), setiap keluhan yang cocok
   (bobot 3, maksimal 3 keluhan), kebutuhan skincare (bobot 3), tekstur (bobot 1), plus bonus
   0,5 untuk produk bebas parfum bila kulit sensitif.
3. Skor dinormalisasi terhadap skor maksimum profil → **persentase kecocokan**.
4. Ambil 3 teratas; seri dipecah dengan popularitas lalu id (deterministik, tanpa `Math.random`).
5. Bila semua skor 0 → mode `popular_fallback`; bila katalog kosong → mode `no_candidate`.
6. Semua logika ada di `src/lib/recommender.ts`; API dan skrip evaluasi memanggil fungsi yang sama.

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
├─ db/schema.sql                  # users, products, quiz_questions, assessments, recommendations, feedback
├─ data/products.json             # 24 produk Emina
├─ data/quiz-questions.json       # 4 pertanyaan kuesioner bawaan
├─ data/eval_profiles.json        # 60 profil lama (tidak dipakai skrip evaluasi saat ini)
├─ public/products/               # packshot produk
├─ scripts/init-db.mjs            # buat ulang tabel + seed
├─ scripts/eval-recommender.ts    # evaluasi rule-based vs baseline popularitas
├─ src/app/(site)/                # halaman pengguna: katalog, produk/[id], kuesioner, hasil/[id], riwayat, login, register
├─ src/app/admin/                 # dashboard, katalog, produk, kuesioner
├─ src/app/api/                   # route handler JSON
├─ src/components/                # Navbar, Footer, ProductCard, Alert, EmptyState, AdminProductForm
└─ src/lib/                       # recommender.ts, quiz-config.ts, db.ts, auth.ts, validation.ts, labels.ts, types.ts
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
npm run db:init        # PERINGATAN: menghapus & membuat ulang tabel, seed 24 produk + 2 akun demo
npm run dev            # http://localhost:3000
```

Perintah lain:

```powershell
npm run build          # build produksi
npm run start          # jalankan hasil build
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run eval           # evaluasi rekomendasi vs baseline popularitas
npm run db:products    # sinkronkan katalog dari data/products.json tanpa menghapus data lain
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
| `/kuesioner` | Kuesioner 4 langkah |
| `/hasil/[id]` | Hasil rekomendasi (hanya pemilik atau admin) |
| `/riwayat` | Riwayat kuesioner pengguna |
| `/login`, `/register` | Autentikasi |
| `/admin` | Dashboard admin |
| `/admin/katalog` | Katalog (tampilan baca) |
| `/admin/produk` | Kelola produk |
| `/admin/kuesioner` | Kelola pertanyaan & aturan |

`/quiz` dan `/produk` dipertahankan sebagai redirect agar tautan lama tetap jalan.

---

## Hasil Evaluasi

`npm run eval` — 20 kombinasi profil dummy (17 dinilai), ground truth dummy:

```text
Model (rule-based)  precision@3 = 0.922  recall@3 = 0.680  hard-filter pass = 100.0%
Baseline (populer)  precision@3 = 0.490  recall@3 = 0.369
Fallback popular_fallback: 0 dari 17 profil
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
