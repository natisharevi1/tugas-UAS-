# PENGUJIAN — SkinMatch L'Oréal

| Item | Isi |
|---|---|
| Tanggal | 2026-12-24 |
| Lingkungan | Windows, Node.js v26.15.1, Next.js 16.5.3 (build produksi `npm run build`), PostgreSQL 18.7 lokal (port 55432, database `postgres`, user `postgres`) |
| Cara uji | Uji black-box lewat HTTP API (`fetch`/`curl`) terhadap server `npm start` + uji tampilan di browser (viewport 800px) |
| Status | Semua skenario di bawah **lulus** sesuai output nyata yang ditempel |

> Semua data (24 produk, 2 akun demo + 1 akun uji, 60 profil evaluasi) adalah **data dummy**.
> Setelah pengujian selesai, database di-reset dengan `npm run db:init` sehingga state akhir bersih:
> 2 akun demo, 24 produk, 0 kuesioner.

---

## 1. Ringkasan Hasil

| Area | Skenario | Hasil |
|---|---|---|
| Build & kualitas kode | `npm run lint`, `npm run typecheck`, `npm run build` | exit 0 semua; build 16 route/halaman |
| Halaman | 9 halaman utama (`/`, `/produk`, `/login`, `/register`, `/quiz`, `/riwayat`, `/admin`, `/admin/produk`, `/hasil/1`) | HTTP 200 semua |
| Auth | register (valid/validasi/duplikat), login (valid/salah), me, logout | sesuai (201/422/409, 200/401) |
| Role & kepemilikan | akses tanpa login, user biasa ke endpoint admin, user lain ke hasil orang lain | 401/403 semua |
| Kuesioner + AI | 3 mode: `cosine`, `popular_fallback`, `no_candidate` | keluar sesuai aturan; 3 item + skor + alasan |
| Rating | owner 5 lalu ubah 3 (upsert), non-pemilik, produk bukan rekomendasi, rating 6 | 200 (id sama), 403, 422, 422 |
| CRUD produk admin | POST validasi/valid, PATCH, DELETE (permanen vs nonaktif), aktifkan kembali | sesuai |
| Dashboard admin | angka dari DB (bukan hardcode) | cocok dengan isi DB saat diuji |
| UI browser | kuesioner 7 langkah → hasil → rating → riwayat; CRUD lewat formulir admin | berhasil |
| Evaluasi AI | `npm run eval` 60 profil vs baseline | precision@3 model 0,956 vs baseline 0,561 |

---

## 2. Build & Pemeriksaan Statis

```text
> eslint            (exit 0)
> tsc --noEmit      (exit 0)
> next build        (exit 0)  ✓ Compiled successfully
```

### 2.1 Waktu respons terukur (lokal, 5 permintaan)

Diukur dengan `performance.now()` di skrip Node terhadap server `npm start` (bukan estimasi):

```text
POST /api/assessments (5 profil berbeda): min 16.9 ms | rata-rata 31.2 ms | maks 82.1 ms
GET / (HTML): 15.6 ms | status 200
GET /api/assessments/1 (detail): 25.8 ms | status 200
```

Semua di bawah target PRD (< 2 detik untuk API; < 3 detik halaman). Angka ini hanya untuk
lingkungan lokal, belum diuji lewat internet/Vercel.

---

## 3. Evaluasi AI (output nyata `npm run eval`)

Dijalankan dengan `tsx scripts/eval-recommender.ts`. Skrip memanggil fungsi `recommend()` yang
**sama** dengan yang dipanggil API `POST /api/assessments`. Data: 60 profil dummy
(`data/eval_profiles.json`) × 24 produk dummy (`data/products.json`).

```text
================================================================
 EVALUASI SKINMATCH — MODEL COSINE VS BASELINE POPULARITAS
================================================================
Jumlah profil uji     : 60 (data dummy)
Jumlah produk katalog : 24 (data dummy)

--- Ringkasan keseluruhan ---
Model (cosine)      precision@3 = 0.956   recall@3 = 0.638   hard-filter pass = 100.0%
Baseline (populer)  precision@3 = 0.561   recall@3 = 0.379
Fallback (popular_fallback): 0 dari 60 profil
Semua item lolos hard filter di tiap profil: YA

--- Ringkasan per jenis kulit ---
jenis kulit     n   model P@3   base P@3   model R@3   base R@3
normal         10      0.967      0.467      0.570      0.277
dry            12      0.917      0.639      0.646      0.471
oily           12      1.000      0.694      0.640      0.431
combination    12      1.000      0.472      0.604      0.272
sensitive      14      0.905      0.524      0.707      0.419

--- Pemeriksaan target (rencana di DESIGN §8.5) ---
Target precision@3 >= 0.80 : 0.956 -> TERCAPAI
Model > baseline           : 0.956 vs 0.561 -> YA
```

Definisi metrik (sama dengan `docs/DESIGN.md` §8.5):

- **Relevan** = produk lolos filter wajib **dan** menargetkan ≥ 1 keluhan yang dipilih profil.
  Label dihitung dari atribut produk dummy yang sama (ground truth dummy) → evaluasi mengukur
  konsistensi internal sistem, bukan kepuasan pengguna nyata.
- **precision@3** = proporsi 3 rekomendasi teratas yang relevan; **recall@3** = proporsi produk
  relevan yang muncul di 3 teratas. Dirata-rata (macro) per profil.
- **Baseline** = 3 produk paling populer (`popularity` tertinggi) yang lolos filter wajib.
- Bobot (keluhan 3, alkohol 1,5, tekstur 1) ditetapkan sebelum evaluasi dan **tidak** disetel
  setelah melihat data uji.

### Profil dengan precision@3 di bawah 1,000 (dilaporkan apa adanya)

Dari 60 profil, **8 profil** punya precision@3 = 0.667 (sisanya 1.000). Semuanya punya
tepat **2 produk relevan**, sehingga peringkat 3 pasti tidak relevan:

| Profil | Jenis kulit | Top-3 model | P@3 | Produk relevan | Produk peringkat 3 yang tidak relevan |
|---|---|---|---|---|---|
| N07 | normal | 5, 8, 24 | 0.667 | 5, 8 | #24 (sunscreen) |
| D01 | dry | 5, 8, 24 | 0.667 | 5, 8 | #24 (sunscreen) |
| D04 | dry | 24, 8, 5 | 0.667 | 8, 24 | #5 (skor 0, tetap masuk karena kandidat terbatas) |
| D12 | dry | 24, 16, 15 | 0.667 | 16, 24 | #15 |
| S02 | sensitive | 8, 5, 24 | 0.667 | 5, 8 | #24 (sunscreen) |
| S03 | sensitive | 8, 5, 24 | 0.667 | 5, 8 | #24 (sunscreen) |
| S07 | sensitive | 24, 9, 5 | 0.667 | 9, 24 | #5 (skor 0, tetap masuk karena kandidat terbatas) |
| S14 | sensitive | 5, 8, 24 | 0.667 | 5, 8 | #24 (sunscreen) |

> Sumber: bagian "Detail per profil" output `npm run eval` (himpunan relevan dari
> `relevant_product_ids` di `data/eval_profiles.json`). Ini keterbatasan pencocokan skor, bukan
> angka yang diubah: ke-8 profil tersebut memang hanya punya 2 produk relevan di katalog dummy.

### Keterbatasan yang jujur

- **Katalog dummy belum punya produk jerawat untuk kulit sensitif** (tidak ada produk yang
  `skin_types` memuat `sensitive` sekaligus `concerns` memuat `acne`). Bila pengguna memilih
  kombinasi itu, filter wajib tidak menyisakan kandidat → mode `no_candidate` (pesan jelas, bukan
  error). Ini keterbatasan cakupan data dummy, bukan bug.
- Sebagian profil hanya punya 2 produk relevan, sehingga peringkat 3 hampir pasti tidak relevan
  (precision@3 maksimum 0.667 untuk profil tersebut).
- Evaluasi memakai ground truth dummy dari atribut produk yang sama — belum ada uji pengguna nyata.

---

## 4. Uji Black-Box API (output nyata)

Server: `npm start` (build produksi) di `http://127.0.0.1:3000`, database baru di-seed ulang.
Skrip uji: Node.js `fetch` dengan cookie jar per pengguna (disimpan di `%TEMP%`, tidak masuk repo).

### 4.1 Halaman & akses publik

| No | Permintaan | Status | Respons (ringkas) |
|---|---|---|---|
| 1 | `GET /` | 200 | HTML landing |
| 2 | `GET /produk` | 200 | HTML katalog |
| 3 | `GET /login` | 200 | HTML login |
| 4 | `GET /register` | 200 | HTML register |
| 5 | `GET /quiz` | 200 | HTML kuesioner |
| 6 | `GET /riwayat` | 200 | HTML riwayat |
| 7 | `GET /admin` | 200 | HTML dashboard admin |
| 8 | `GET /admin/produk` | 200 | HTML kelola produk |
| 9 | `GET /hasil/1` | 200 | HTML hasil |
| 10 | `GET /api/auth/me` tanpa login | 401 | `"Belum masuk."` |
| 11 | `GET /api/admin/dashboard` tanpa login | 401 | `"Silakan masuk terlebih dahulu."` |
| 12 | `GET /api/assessments` tanpa login | 401 | `"Silakan masuk terlebih dahulu."` |
| 13 | `GET /api/products` | 200 | 24 produk |
| 14 | `GET /api/products?category=serum` | 200 | 7 produk |
| 15 | `GET /api/products?category=ngawur` | 422 | `"Kategori produk tidak valid."` |

### 4.2 Autentikasi & sesi

| No | Skenario | Status | Respons (ringkas) |
|---|---|---|---|
| 16 | Register password `123` | 422 | `"Password minimal 8 karakter."` |
| 17 | Register `Uji Coba / uji@skinmatch.demo / rahasia123` | 201 | user id 3 role `user` |
| 18 | Header cookie sesi | — | `sm_session=…; Path=/; Expires=…; Max-Age=604800; HttpOnly; SameSite=lax` |
| 19 | Register ulang `UJI@skinmatch.demo` (huruf besar) | 409 | `"Email sudah terdaftar. Silakan masuk."` |
| 20 | `GET /api/auth/me` dengan cookie | 200 | data user |
| 21 | Login password salah | 401 | `"Email atau password salah."` |
| 22 | Login `admin@skinmatch.demo / admin1234` | 200 | role `admin` |
| 23 | Login `user@skinmatch.demo / user1234` | 200 | role `user` |
| 24 | Logout lalu `GET /api/auth/me` | 200 lalu 401 | `{"ok":true}` lalu `"Belum masuk."` |

Password tersimpan sebagai hash bcrypt (`$2b$10$…`, diverifikasi lewat query DB) dan API tidak
pernah mengembalikan `password_hash`.

### 4.3 Kuesioner, AI, dan kepemilikan data

| No | Skenario | Status | Respons (ringkas) |
|---|---|---|---|
| 25 | User `POST /api/assessments` (oily, acne+oiliness, medium, budget 300rb, tekstur light) | 201 | mode `cosine`, 3 item |
| 26 | `POST` tanpa keluhan (`concerns: []`) | 422 | `"Keluhan minimal 1 pilihan."` |
| 27 | `POST` `skin_type: "xyz"` | 422 | `"Jenis kulit tidak valid."` |
| 28 | `GET /api/assessments/[id]` oleh pemilik | 200 | detail + `isOwner: true` |
| 29 | `GET` oleh user demo (bukan pemilik) | 403 | `"Anda tidak berhak melihat hasil kuesioner ini."` |
| 30 | `GET` oleh admin | 200 | detail + `isOwner: false` |
| 31 | `GET` tanpa login | 401 | `"Silakan masuk terlebih dahulu."` |
| 32 | `GET /api/assessments/abc` | 400 | `"ID tidak valid."` |
| 33 | `GET /api/assessments/99999` | 404 | `"Hasil kuesioner tidak ditemukan."` |
| 34 | `GET /api/assessments` (riwayat pemilik) | 200 | 2 kuesioner, terbaru di atas |

Isi rekomendasi nyata untuk skenario 25 (dari respons API):

```text
#1 Foaming Facial Cleanser [CeraVe] Rp145.000 match=78% |
   Cocok untuk kulit berminyak; Membantu mengatasi jerawat; Membantu mengatasi minyak berlebih; Bebas parfum, sesuai kebutuhan kulit Anda
#2 Normaderm BHA Anti-Acne Serum [Vichy] Rp260.000 match=78% |
   Cocok untuk kulit berminyak; Membantu mengatasi jerawat; Membantu mengatasi minyak berlebih; Bebas parfum, sesuai kebutuhan kulit Anda
#3 Effaclar Duo+ Anti-Imperfections [La Roche-Posay] Rp285.000 match=52% |
   Cocok untuk kulit berminyak; Membantu mengatasi jerawat; Bebas parfum, sesuai kebutuhan kulit Anda; Bertekstur ringan
```

Mode `popular_fallback` — `POST` (dry, acne, sensitivitas low, budget 150rb, tekstur any, tanpa
kewajiban bebas parfum), tidak ada produk yang lolos filter wajib sekaligus menargetkan `acne`:

```text
[201] mode=popular_fallback
#1 Moisturising Cream (score=null)          alasan: Cocok untuk kulit kering
#2 Hydrating Sheer Sunscreen SPF 50 (null)  alasan: Cocok untuk kulit kering
#3 Revitalift Hyaluronic Acid Serum (null)  alasan: Cocok untuk kulit kering
message: "Tidak ditemukan produk yang secara spesifik menangani keluhan pilihan Anda. Berikut produk yang cocok untuk jenis kulit dan budget Anda."
```

Mode `no_candidate` — admin menonaktifkan sementara produk #5, #8, #24 (kandidat untuk dry +
budget ≤150rb + bebas parfum), lalu user `POST` (dry, dryness, sensitivitas high, budget 150rb,
tekstur light):

```text
produk aktif sekarang: 21
[201] mode=no_candidate items=[]
message: "Belum ada produk aktif yang cocok dengan jenis kulit, budget, dan preferensi Anda. Coba naikkan budget atau ubah jawaban kuesioner."
```

Setelah itu produk #5, #8, #24 diaktifkan kembali → 24 produk aktif.

### 4.4 Feedback rating

| No | Skenario | Status | Respons (ringkas) |
|---|---|---|---|
| 35 | Pemilik `POST /api/feedback` rating 5 | 200 | feedback id 1 rating 5 |
| 36 | Pemilik kirim lagi rating 3 (produk sama) | 200 | feedback id **1** rating 3 (upsert, bukan baris baru) |
| 37 | Produk bukan bagian rekomendasi kuesioner | 422 | `"Produk ini bukan bagian dari rekomendasi pada kuesioner tersebut."` |
| 38 | Rating 6 | 422 | `"Rating harus di antara 1 dan 5."` |
| 39 | User demo (bukan pemilik) | 403 | `"Anda hanya bisa menilai hasil kuesioner milik sendiri."` |
| 40 | Admin (bukan pemilik) | 403 | `"Anda hanya bisa menilai hasil kuesioner milik sendiri."` |
| 41 | Tanpa login | 401 | `"Silakan masuk terlebih dahulu."` |
| 42 | `GET /api/assessments/[id]` setelah feedback | 200 | item #1 `feedbackRating: 3`, item #2 `null` |

### 4.5 CRUD produk admin, role, dan dashboard

| No | Skenario | Status | Respons (ringkas) |
|---|---|---|---|
| 43 | User biasa `GET /api/admin/products` | 403 | `"Akses ditolak. Halaman ini hanya untuk admin."` |
| 44 | User biasa `GET /api/admin/dashboard` | 403 | sama |
| 45 | User biasa `POST /api/admin/products` | 403 | sama |
| 46 | Admin `POST` produk harga 500 | 422 | `"Harga harus di antara 1000 dan 10000000."` |
| 47 | Admin `POST` produk valid "Produk Uji CRUD" | 201 | id 25, Rp99.000, aktif |
| 48 | Admin `PATCH` harga 125000 & popularity 77 | 200 | id 25 harga Rp125.000 |
| 49 | Admin `PATCH` body `{}` | 422 | `"Tidak ada data produk yang dikirim untuk diubah."` |
| 50 | Admin `DELETE` produk #25 (belum pernah direkomendasikan) | 200 | `mode:"deleted"`, `"Produk dihapus permanen."`; katalog publik 24 produk |
| 51 | Admin `DELETE` produk #4 (sudah pernah direkomendasikan) | 200 | `mode:"deactivated"`, `"Produk sudah pernah direkomendasikan atau dinilai, jadi hanya dinonaktifkan agar riwayat pengguna tetap utuh."`; katalog publik 23 |
| 52 | Admin `PATCH` produk #4 `is_active:true` | 200 | produk kembali di katalog publik (24) |
| 53 | Admin `GET /api/admin/dashboard` | 200 | `users=3 assessments=3 feedback=1 avg=3 top=Effaclar Duo+(1), Foaming Facial Cleanser(1), Hydrating Sheer Sunscreen(1), Moisturising Cream(1), Normaderm BHA(1) skinTypes=["dry:2","oily:1"]` |

Angka dashboard di atas cocok dengan isi database pada saat pengujian (3 akun = 2 demo + 1 akun
uji, 3 kuesioner, 1 feedback bernilai 3 → rata-rata 3).

### 4.6 Fitur admin kuesioner (diuji 24 Des 2026, setelah redesign)

| No | Skenario | Status | Respons (ringkas) |
|---|---|---|---|
| 64 | `GET /api/quiz-questions` tanpa login | 200 | 7 pertanyaan (skin_type … had_irritation), teks bawaan |
| 65 | `PUT /api/admin/quiz-questions` tanpa login | 401 | `"Silakan masuk terlebih dahulu."` |
| 66 | Admin mengubah judul pertanyaan #1 lalu `GET /api/quiz-questions` | 200 → 200 | judul berubah menjadi `"Uji editor: bagaimana kondisi kulitmu?"`; dikembalikan ke teks asli → 200 |
| 67 | Admin mengubah **nilai** pilihan `normal` menjadi `xxx` | 422 | `"Nilai pilihan tidak boleh diubah karena dipakai untuk menghitung rekomendasi."` |
| 68 | Admin `POST /api/assessments` (jawaban valid) | 403 | `"Admin tidak mengisi kuesioner. Kuesioner hanya untuk pengguna biasa; admin mengelola teksnya di Dashboard."` |
| 69 | Pengguna biasa `POST /api/assessments` (jawaban valid) | 201 | `assessment_id:1`, `mode:"cosine"` |
| 70 | Browser: login admin → navbar & `/quiz`; buka `/admin/kuesioner` | — | Navbar `Katalog Dashboard Kelola Produk Kelola Kuesioner Keluar` (tanpa Kuesioner/Riwayat); `/quiz` menampilkan "Admin tidak mengisi kuesioner"; editor menampilkan 7 kartu |
| 71 | Browser: ubah label lewat editor → simpan → login pengguna → buka `/quiz` | — | Label pilihan pertama berubah menjadi `"Kulit Normal (uji)"`; setelah dikembalikan, label `"Normal"` lagi |

Setelah pengujian, data uji dibersihkan (`assessments=0`, `quiz_questions=7`) agar dashboard demo
kembali bersih.

---

## 5. Uji Tampilan di Browser (viewport 800px, Chromium)

| No | Langkah | Hasil nyata |
|---|---|---|
| 54 | Buka `/` | Landing tampil; menu: Katalog, Masuk, Daftar |
| 55 | `/login` → klik **Isi otomatis** (akun pengguna demo) → **Masuk** | Email/Password terisi; diarahkan ke `/quiz`; navbar menampilkan Kuesioner, Riwayat, Keluar |
| 56 | Isi kuesioner 7 langkah (Berminyak; Jerawat + Minyak berlebih; Sedang; ≤ Rp300.000; Ringan; Tidak apa-apa berparfum; Tidak pernah) → **Lihat rekomendasi** | Diarahkan ke `/hasil/5`; ringkasan profil benar (Berminyak, sensitivitas sedang, budget Rp300.000, tekstur ringan, keluhan Minyak berlebih + Jerawat); 3 kartu produk dengan skor, alasan, badge atribut |
| 57 | Klik tombol bintang ke-5 pada produk #1 | Muncul pesan `"Terima kasih! Rating Anda tersimpan."` |
| 58 | Buka `/riwayat` | Daftar kuesioner: item terbaru `Skor kemiripan · 3 produk · 1 dinilai`, item sebelumnya `3 produk`, tombol `Lihat hasil →` |
| 59 | Klik **Keluar** | Kembali ke `/`; navbar menampilkan Masuk/Daftar |
| 60 | `/login` → **Isi otomatis** (akun admin demo) → **Masuk** → buka `/admin` | Dashboard: Total pengguna **3**, Total kuesioner **5**, Total rating masuk **2**, Rata-rata rating **4.00 / 5**; produk paling sering direkomendasikan (Foaming Facial Cleanser 3×, Normaderm 3×, Effaclar 2×, dst.); rating per produk (Foaming 4.00 dari 2); sebaran jenis kulit (Berminyak 3 (60%), Kering 2 (40%)) |
| 61 | Buka `/admin/produk` | Tabel 24 produk; filter Semua (24) / Aktif (24) / Nonaktif (0) |
| 62 | Klik **+ Tambah produk**, isi formulir (nama "Produk Uji UI", kategori Serum, harga 88000, deskripsi, kandungan, pilih jenis kulit Kering & keluhan Kusam) → **Tambah produk** | Pesan `"Produk "Produk Uji UI" berhasil ditambahkan."`; tabel menjadi 25 baris |
| 63 | Klik **Hapus** pada baris "Produk Uji UI" → konfirmasi **Ya, lanjutkan** | Pesan `"Produk dihapus permanen."`; tabel kembali 24 baris |

Tangkapan layar bukti tampilan ada di `docs/screenshots/`:

- `01-landing.png` — halaman awal
- `02-hasil-rekomendasi.png` — halaman hasil rekomendasi (data uji, sudah dihapus)
- `03-dashboard-admin.png` — dashboard admin pada state demo bersih (2 akun, 0 kuesioner)
- `15-admin-kuesioner.png` — editor teks kuesioner di `/admin/kuesioner`

---

## 6. Bug / Masalah yang Ditemukan & Perbaikannya

| # | Masalah | Penyebab | Perbaikan | Status |
|---|---|---|---|---|
| 1 | `npm run lint` gagal: 4 error `react-hooks/set-state-in-effect` (halaman `admin`, `admin/produk`, `hasil/[id]`, `produk`) | `setLoading(true)`/set state dipanggil sinkron di dalam `useEffect` | Pindahkan fetch ke fungsi `reload()` yang dipanggil dari effect; gunakan `reloadKey` untuk memicu muat ulang | Diperbaiki, lint exit 0 |
| 2 | Variabel `CATEGORIES` tidak terpakai | Sisa refactor | Dihapus | Diperbaiki |
| 3 | Navigasi setelah logout memakai `window.location.href` (memicu full reload) | Implementasi awal | Ganti ke `router.push("/")` + `router.refresh()` | Diperbaiki |
| 4 | Navbar meluap/membungkus di lebar ±800px ("Keling" terpotong) | Padding/teks tautan terlalu lebar + teks "Hai, Admin" tampil mulai `sm:` | Ukuran tautan dibuat responsif (`px-2.5 sm:px-3`), teks "Hai, …" baru tampil mulai `lg:` | Diperbaiki, diperiksa ulang di browser |
| 5 | Tidak ada produk dummy untuk keluhan `acne` pada kulit `sensitive` | Cakupan data dummy | **Tidak diubah** (bukan bug kode); ditangani sebagai `no_candidate` dan dicatat sebagai keterbatasan di README/PENGUJIAN | Didokumentasikan |
| 6 | 8 profil (N07, D01, D04, D12, S02, S03, S07, S14) punya precision@3 0.667 | Profil tersebut hanya punya 2 produk relevan di katalog dummy; peringkat 3 lolos filter wajib tetapi tidak menargetkan keluhan | Tidak dilakukan tuning setelah melihat data uji (menjaga kejujuran evaluasi); dilaporkan apa adanya | Didokumentasikan |

---

## 7. Catatan & Sisa Pekerjaan

- **Deploy online belum dilakukan** (butuh login akun Neon/GitHub/Vercel milik mahasiswa). Langkah
  deploy sudah ditulis di `README.md` dan `docs/RENCANA.md` M10.
- **Belum ada uji pengguna nyata** (validasi 3–5 responden adalah nilai tambah opsional P2).
- Data setelah pengujian di-reset: `npm run db:init` → 2 akun demo, 24 produk, 0 kuesioner.
- Untuk mengulang pengujian: nyalakan PostgreSQL, `npm run db:init`, `npm run build`,
  `npm run start`, lalu ulangi skenario di atas.
