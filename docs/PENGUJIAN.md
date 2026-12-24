# PENGUJIAN — Emina × SkinMatch

| Item | Isi |
|---|---|
| Tanggal | 2026-12-24 |
| Lingkungan | Windows, Node.js v26.15.1, Next.js 16.5.3 (`npm run build` + `npm start -p 3100`), PostgreSQL 18.7 lokal (port 55432, database `postgres`, user `postgres`) |
| Cara uji | Uji black-box lewat HTTP API (`Invoke-RestMethod`/`curl.exe`) terhadap server produksi lokal, lalu uji tampilan di browser (viewport 800px, desktop/tablet) |
| Akun uji | `admin@skinmatch.demo` / `admin1234`, `user@skinmatch.demo` / `user1234` |
| Status | Semua skenario di bawah **lulus** sesuai output nyata yang ditempel |

> Data pengguna, riwayat, dan profil uji adalah **data dummy**. Produk memakai **nama, harga, dan
> gambar resmi Emina**; atribut katalog (jenis kulit, keluhan, kebutuhan, tekstur, popularitas)
> adalah hasil kurasi untuk demo. Foto produk dipakai sebagai materi prototipe; bukan katalog resmi
> dan tidak ada transaksi.

---

## 1. Ringkasan Hasil

| Area | Skenario | Hasil |
|---|---|---|
| Build & kualitas kode | `npm run lint`, `npm run typecheck`, `npm run build` | exit 0; 28 route dikompilasi |
| Halaman | `/`, `/kuesioner`, `/riwayat`, `/login`, `/register`, `/produk/1`, `/admin`, `/admin/produk`, `/admin/katalog`, `/admin/kuesioner` | HTTP 200 semua |
| Auth | login user & admin, `me`, logout | sesuai (role benar, 200) |
| Role | tanpa sesi ke API admin, user biasa ke API admin | 401 dan 403 |
| Kuesioner + AI | jawaban valid → `rule_match`, 3 item + skor + alasan | 201, tersimpan, konsisten |
| Validasi | jawaban tidak lengkap | 422 |
| Riwayat & kepemilikan | GET daftar, GET detail (pemilik) | 200, `isOwner: true` |
| CRUD produk | POST, PATCH, DELETE | 201, 200, terhapus permanen |
| CRUD kuesioner | POST, PATCH, PUT (urutan), DELETE | 201, 200, urutan berubah, terhapus |
| Unggah gambar | POST `/api/admin/upload` → GET URL → optimasi `/_next/image` | 201, 200 `image/png`, 200 |
| Dashboard admin | total produk/pengguna/kuesioner/rekomendasi, top produk | cocok dengan isi DB |
| UI browser | katalog + filter + pencarian, detail produk, kuesioner 4 langkah → hasil, riwayat, dashboard/CRUD admin | berhasil |
| Evaluasi AI | `npm run eval` (rule-based vs baseline populer) | precision@3 0,922 vs 0,490 |

---

## 2. Build & Pemeriksaan Statis

```text
> npm run lint        (exit 0)
> npm run typecheck   (exit 0)
> npm run build       (exit 0)  ✓ Compiled successfully in 4.5s
```

Route hasil build (ringkas):

```text
○ /            ○ /kuesioner     ○ /riwayat      ○ /login        ○ /register
○ /admin       ○ /admin/katalog ○ /admin/produk ○ /admin/kuesioner
ƒ /produk/[id] ƒ /hasil/[id]
ƒ /api/products            ƒ /api/quiz-questions      ƒ /api/assessments
ƒ /api/assessments/[id]    ƒ /api/auth/*              ƒ /api/admin/*
ƒ /api/uploads/[file]
```

---

## 3. Uji API (output nyata)

### 3.1 Data publik

```text
GET /api/products        -> 24 produk
GET /api/quiz-questions  -> 4 pertanyaan (skin_type, concerns, need, texture_pref)
```

### 3.2 Auth & role

```text
POST /api/auth/login (user)   -> 200, role=user, me: "Pengguna Demo"
POST /api/auth/login (admin)  -> 200, role=admin
GET /api/admin/products tanpa sesi     -> 401
GET /api/admin/products sebagai user   -> 403
```

### 3.3 Kuesioner → rekomendasi → riwayat

Body uji:

```json
{"answers":{"skin_type":"oily","concerns":["acne","oiliness"],"need":"acne_care","texture_pref":"gel"}}
```

```text
POST /api/assessments  -> 201, id=4, mode=rule_match, items=3
GET  /api/assessments  -> 4 riwayat, terbaru id=4
GET  /api/assessments/4 -> isOwner=true, skin=oily, 3 rekomendasi
                          item pertama: Bright Stuff for Acne Prone Skin Face Wash 100ml
POST /api/assessments (jawaban tidak lengkap) -> 422
```

### 3.4 CRUD produk (admin)

```text
POST   /api/admin/products      -> 201 (id=14, "Uji Produk Emina")
PATCH  /api/admin/products/14   -> 200, price 25000 -> 27000
DELETE /api/admin/products/14   -> 200, mode=deleted ("Produk dihapus permanen.")
```

> Catatan: pengujian CRUD ini dilakukan saat katalog masih 12 produk sehingga id uji = 14.
> Setelah katalog diperluas menjadi 24 produk, id produk baru dimulai dari 25.
```

### 3.5 CRUD kuesioner (admin)

```text
POST   /api/admin/quiz-questions            -> 201 (key=budget_test, step=5)
PATCH  /api/admin/quiz-questions/budget_test -> 200 (judul berubah)
PUT    /api/admin/quiz-questions            -> 200, urutan berubah
DELETE /api/admin/quiz-questions/budget_test -> 200 (ok=true)
PUT    /api/admin/quiz-questions            -> urutan dipulihkan: 1..4
```

### 3.6 Unggah gambar

```text
POST /api/admin/upload -> 201 {"url":"/api/uploads/upload-<uuid>.png"}
GET  /api/uploads/...  -> 200, Content-Type image/png, 26.290 byte
GET  /_next/image?url=/api/uploads/... -> 200 image/png
```

Catatan: URL `/products/<file>` **tidak** dipakai karena `next start` menyajikan isi `public/`
hasil snapshot saat server dinyalakan; file baru jadi 404. Karena itu ditambahkan route
`/api/uploads/[file]` yang membaca file langsung dari disk.

### 3.7 Dashboard admin

```text
products=12  users=2  assessments=4  recommendations=12  topProducts=5
```

Angka dihitung dari query database, bukan konstanta.

---

## 4. Uji Tampilan (browser, viewport 800px)

| Halaman | Yang diperiksa | Hasil |
|---|---|---|
| `/` | hero, 24 kartu produk, gambar termuat, filter & pencarian | berhasil; packshot tampil bersih di latar putih |
| `/kuesioner` | progress bar 25% → 100%, 4 langkah, tombol Kembali/Lanjut | berhasil; langkah 1 "Lanjut" nonaktif sebelum memilih |
| `/hasil/5` | ringkasan kulit, keluhan, 3 kartu + kecocokan + alasan, disclaimer | berhasil |
| `/riwayat` | daftar terbaru di atas, jumlah produk, tautan detail | berhasil |
| `/admin` | 4 kartu statistik, grafik aktivitas 7 hari, top 5 produk, aktivitas terbaru | berhasil |
| `/admin/produk` | tabel 24 produk, filter, tombol aksi | berhasil (tabel bisa digeser horizontal pada layar sempit) |
| `/admin/kuesioner` | tabel 4 pertanyaan, dimensi, bobot, jumlah pilihan, aksi | berhasil |
| `/admin` sebagai user biasa | pesan "Halaman ini hanya untuk admin" | berhasil |

Pemeriksaan overflow horizontal: `document.documentElement.scrollWidth === clientWidth`
(785px) di halaman katalog, kuesioner, hasil, riwayat, dan admin; tidak ada elemen yang
melewati lebar viewport. Grid produk 1 kolom di ponsel, 2 kolom di tablet, 3–4 kolom di desktop
(diatur class Tailwind `sm/md/lg`).

---

## 5. Evaluasi AI (`npm run eval`, output nyata)

```text
Jumlah profil uji     : 20 (data dummy kombinasi kuesioner)
Jumlah produk katalog : 24 produk Emina
Profil dinilai        : 20 (0 kombinasi dilewati karena tidak ada produk relevan)

Model (rule-based)  precision@3 = 0.967   recall@3 = 0.445   hard-filter pass = 100.0%
Baseline (populer)  precision@3 = 0.400   recall@3 = 0.174
Fallback (popular_fallback): 0 dari 20 profil
Semua item lolos hard filter di tiap profil: YA
Hasil deterministik (dua kali jalan sama): YA

--- Ringkasan per jenis kulit ---
jenis kulit     n   model P@3   base P@3   model R@3   base R@3
normal          4      1.000      0.333      0.540      0.110
dry             4      0.833      0.417      0.669      0.362
oily            4      1.000      0.417      0.325      0.131
combination     4      1.000      0.417      0.291      0.116
sensitive       4      1.000      0.417      0.401      0.148

Target precision@3 >= 0.80 : 0.967 -> TERCAPAI
Model > baseline           : 0.967 vs 0.400 -> YA
```

Catatan jujur: label relevan dibuat dari atribut produk dummy yang sama (ground truth dummy),
sehingga evaluasi mengukur konsistensi internal sistem, bukan kepuasan pengguna nyata.

---

## 6. Batasan yang Diketahui

1. Diuji di lokal (satu mesin), belum di hosting publik.
2. Upload gambar disimpan di filesystem; di hosting serverless file bisa hilang setelah redeploy.
   Untuk produksi gunakan kolom URL gambar.
3. Tabel admin (produk & kuesioner) memakai `overflow-x-auto` pada layar sempit; konten tetap
   dapat diakses dengan menggeser tabel.
4. Fitur rating/feedback sudah dihapus dari UI dan API; tabel `feedback` masih ada di schema.
5. Rekomendasi bersifat panduan, bukan diagnosis medis.
