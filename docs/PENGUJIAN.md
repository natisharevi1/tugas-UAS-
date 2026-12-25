# PENGUJIAN — Emina × SkinMatch

| Item | Isi |
|---|---|
| Tanggal | 2026-12-25 |
| Lingkungan | Windows, Node.js v26.15.1, Next.js 16.5.3 (`npm run build` + `next start -p 3100`), PostgreSQL 18.7 lokal (port 55432, database `postgres`, user `postgres`) |
| Cara uji | Uji black-box lewat HTTP API (`Invoke-RestMethod`) terhadap server produksi lokal, lalu uji tampilan di browser (desktop 1280×900, mobile 390×844) |
| Akun uji | `admin@skinmatch.demo` / `admin1234`, `user@skinmatch.demo` / `user1234` |
| Status | Semua skenario di bawah **lulus** sesuai output nyata yang ditempel |

> Data pengguna, riwayat, dan profil uji adalah **data dummy**. Produk memakai **nama, harga, dan
> gambar resmi Emina**; atribut katalog (jenis kulit, keluhan, kebutuhan, sensitivitas, tekstur,
> popularitas) adalah hasil kurasi untuk demo. Foto produk dipakai sebagai materi prototipe; bukan
> katalog resmi dan tidak ada transaksi.

---

## 1. Ringkasan Hasil

| Area | Skenario | Hasil |
|---|---|---|
| Build & kualitas kode | `npm run lint`, `npm run typecheck`, `npm run build` | exit 0; **29 route** dikompilasi |
| Halaman | `/`, `/kuesioner`, `/riwayat`, `/login`, `/register`, `/produk/[id]`, `/hasil/[id]`, `/admin`, `/admin/produk`, `/admin/katalog`, `/admin/kuesioner`, `/admin/aturan` | HTTP 200 semua |
| Auth | login user & admin, `me`, logout | sesuai (role benar, 200) |
| Role | tanpa sesi ke API admin, user biasa ke API admin | 401 dan 403 |
| Kuesioner + AI | 5 jawaban valid → `rule_match`, 3 item + skor + alasan | 201, tersimpan, konsisten |
| Validasi | jawaban tanpa sensitivitas | 422 |
| Riwayat & kepemilikan | GET daftar, GET detail (pemilik), detail orang lain | 200, `isOwner: true`, 403 |
| Rutinitas | pagi & malam, urutan per kategori, produk dari DB | 3 langkah pagi, 2 langkah malam |
| Perbandingan | dua hasil milik sendiri, hasil sama ditolak | tampil berdampingan, validasi bekerja |
| CRUD produk | POST, PATCH, DELETE | 201, 200, terhapus permanen |
| CRUD kuesioner | POST, PATCH, PUT (urutan), DELETE | 201, 200, urutan berubah, terhapus |
| CRUD aturan | POST, PATCH, DELETE | 201, 200, terhapus; kembali 4 aturan |
| Unggah gambar | POST `/api/admin/upload` → GET URL → optimasi `/_next/image` | 201, 200 `image/png`, 200 |
| Dashboard admin | total produk/pengguna/kuesioner/rekomendasi, top produk | cocok dengan isi DB |
| UI browser | katalog + filter + pencarian, detail, kuesioner 5 langkah, hasil + rutinitas, riwayat + perbandingan, admin + aturan | berhasil |
| Uji asap otomatis | `npm run smoke` (9 pemeriksaan) | 9/9 lolos |
| Deploy online | Vercel + Neon, `npm run smoke -- https://uas-natisha.vercel.app` | live, 9/9 lolos |
| Build tanpa database | `DATABASE_URL` diarahkan ke alamat mati, lalu `npm run build` | exit 0 (build tidak butuh DB) |
| Evaluasi AI | `npm run eval` (rule-based vs baseline populer) | precision@3 0,967 vs 0,400 |

---

## 2. Build & Pemeriksaan Statis

```text
> npm run typecheck   (exit 0)
> npm run lint        (exit 0)
> npm run build       (exit 0)  ✓ Compiled successfully
```

Route hasil build:

```text
○ /            ○ /kuesioner     ○ /riwayat      ○ /login        ○ /register
○ /admin       ○ /admin/aturan  ○ /admin/katalog ○ /admin/produk ○ /admin/kuesioner
ƒ /produk/[id] ƒ /hasil/[id]
ƒ /api/products            ƒ /api/quiz-questions      ƒ /api/assessments
ƒ /api/assessments/[id]    ƒ /api/auth/*              ƒ /api/admin/*
ƒ /api/admin/rules         ƒ /api/admin/rules/[id]    ƒ /api/uploads/[file]
```

Jumlah route aplikasi: **29** (bertambah `/admin/aturan`, `/api/admin/rules`, dan
`/api/admin/rules/[id]` dibanding versi 4 pertanyaan).

Build diuji juga dengan `DATABASE_URL` yang tidak bisa dijangkau (`postgresql://...@127.0.0.1:9/...`)
dan tetap **exit 0**. Artinya proses build Vercel tidak bergantung pada database; data baru dibaca
saat rute dinamis dijalankan.

---

## 3. Uji API (output nyata)

### 3.1 Data publik

```text
GET /api/products        -> 24 produk
GET /api/quiz-questions  -> 5 pertanyaan:
                            skin_type, concerns, need, sensitivity, texture_pref
```

### 3.2 Auth & role

```text
POST /api/auth/login (user)   -> 200, role=user, me: "Pengguna Demo"
POST /api/auth/login (admin)  -> 200, role=admin
GET /api/admin/rules tanpa sesi     -> 401
GET /api/admin/rules sebagai user   -> 403
POST /api/admin/rules sebagai user  -> 403
```

### 3.3 Kuesioner → rekomendasi → riwayat

Body uji (5 jawaban):

```json
{"answers":{"skin_type":"oily","concerns":["acne","oiliness"],"need":"acne_care","sensitivity":"high","texture_pref":"gel"}}
```

```text
POST /api/assessments  -> 201, id=12, mode=rule_match, items=3
  #1 Bright Stuff for Acne Prone Skin Face Wash 100ml   100%
  #2 Ms. Pimple Acne Solution Moisturizing Gel          100%
  #3 Bright Stuff for Acne Prone Skin Face Wash 50ml     95%
GET  /api/assessments  -> 2 riwayat milik akun uji, terbaru id=13
GET  /api/assessments/12 -> isOwner=true, profile.sensitivity=high
POST /api/assessments (tanpa sensitivitas) -> 422
GET  /api/assessments/8 sebagai akun lain  -> 403
```

Contoh alasan yang tersimpan dan tampil di kartu:

```text
Dipilih karena kamu memilih jerawat sebagai permasalahan kulit.
Diprioritaskan untuk kulit berminyak agar minyak lebih terkontrol.
Cocok untuk kulit berminyak
Cocok untuk kulit dengan jerawat
```

### 3.4 Rutinitas pagi & malam

```text
GET /api/assessments/12 -> routine
  pagi  : 1. Bright Stuff for Acne Prone Skin Face Wash 100ml [recommendation]
          2. Ms. Pimple Acne Solution Moisturizing Gel      [recommendation]
          3. Emina Sun Battle SPF 50 PA++++ Cica Acne Fighter Sunscreen [complement]
  malam : 1. Bright Stuff for Acne Prone Skin Face Wash 100ml [recommendation]
          2. Ms. Pimple Acne Solution Moisturizing Gel      [recommendation]
```

Pelengkap dipakai hanya bila kategori belum ada di 3 rekomendasi, tetap produk aktif di database
dan tetap lolos filter jenis kulit. Tidak ada produk karangan di luar katalog.

### 3.5 CRUD produk (admin)

```text
POST   /api/admin/products      -> 201 (produk uji)
PATCH  /api/admin/products/[id] -> 200 (harga berubah)
DELETE /api/admin/products/[id] -> 200 (terhapus permanen)
```

### 3.6 CRUD kuesioner (admin)

```text
POST   /api/admin/quiz-questions             -> 201 (pertanyaan uji)
PATCH  /api/admin/quiz-questions/[key]       -> 200 (judul berubah)
PUT    /api/admin/quiz-questions             -> 200 (urutan berubah)
DELETE /api/admin/quiz-questions/[key]       -> 200 (ok=true)
PUT    /api/admin/quiz-questions             -> urutan dipulihkan 1..5
```

### 3.7 CRUD aturan rekomendasi (admin)

```text
GET    /api/admin/rules      -> 4 aturan awal
POST   /api/admin/rules      -> 201 (id=6, produk 1,2)
PATCH  /api/admin/rules/6    -> 200 (bonus 1,5; produk 1)
DELETE /api/admin/rules/6    -> 200 (ok)
GET    /api/admin/rules      -> kembali 4 aturan
```

Aturan hanya menambah bonus skor; filter wajib jenis kulit tetap berlaku dan total bonus dibatasi
6 poin. Aturan tidak dapat dipakai pengguna biasa (401/403).

### 3.8 Unggah gambar

```text
POST /api/admin/upload -> 201 {"url":"/api/uploads/upload-<uuid>.png"}
GET  /api/uploads/...  -> 200, Content-Type image/png
GET  /_next/image?url=/api/uploads/... -> 200 image/png
```

Catatan: URL `/products/<file>` **tidak** dipakai untuk file baru karena `next start` menyajikan isi
`public/` hasil snapshot saat server dinyalakan. Route `/api/uploads/[file]` membaca file langsung
dari disk. Packshot bawaan di `public/products/` tetap disajikan langsung dengan `unoptimized`.

### 3.9 Dashboard admin

```text
users=3  products=24  questions=5  assessments=8
recommendations=24  rules=4  rule_products=34
```

Angka dihitung dari query database, bukan konstanta.

---

## 4. Uji Tampilan (browser)

| Halaman | Yang diperiksa | Hasil |
|---|---|---|
| `/` | hero, 24 kartu produk, gambar termuat, filter & pencarian | berhasil; packshot tampil bersih di latar putih |
| `/login` | layout editorial dua kolom, bingkai packshot, form masuk, tombol akun demo | berhasil; akun demo terisi, login 200 |
| `/register` | form nama/email/password, indikator kekuatan password, panel langkah | berhasil; label kekuatan berubah ("Kuat") |
| `/kuesioner` | progress bar 20% → 100%, **5 langkah**, tombol Kembali/Lanjut | berhasil; langkah 1 "Lanjut" nonaktif sebelum memilih |
| `/kuesioner` langkah 4 | pertanyaan sensitivitas Rendah/Sedang/Tinggi | berhasil |
| `/kuesioner` (sudah punya hasil) | layar pilihan “Kamu sudah punya hasil”, ringkasan hasil terakhir, tombol **Lihat hasil saya** dan **Isi kuesioner baru** | berhasil; hasil terbaru terbuka, kuesioner baru hanya terbuka setelah memilih |
| `/kuesioner?mulai=1` | kuesioner langsung terbuka tanpa layar pilihan | berhasil (dipakai tombol “Ulangi kuesioner” dan “Kuesioner baru”) |
| `/hasil/8` | ringkasan profil + sensitivitas, 3 kartu (foto, kategori, manfaat, jenis kulit, alasan, tombol detail) | berhasil |
| `/hasil/8` (digulir) | rutinitas pagi & malam berurutan + catatan | berhasil |
| `/riwayat` | tanggal, jenis kulit, sensitivitas, kebutuhan, keluhan, jumlah produk, tombol "Lihat Hasil" | berhasil |
| `/riwayat` kosong | teks “Kamu belum memiliki riwayat rekomendasi…” + tombol "Mulai Kuesioner" | berhasil |
| `/riwayat` bandingkan | pilih dua hasil, tampil berdampingan, catatan netral | berhasil |
| `/admin` | kartu statistik, grafik aktivitas 7 hari, produk teratas, aktivitas terbaru | berhasil |
| `/admin/produk` | tabel 24 produk, filter, tombol aksi | berhasil (tabel bisa digeser horizontal di layar sempit) |
| `/admin/kuesioner` | tabel **5 pertanyaan**, dimensi, bobot, jumlah pilihan, tautan aturan | berhasil |
| `/admin/aturan` | 4 kartu aturan, bonus, alasan, status, produk terkait | berhasil |
| `/admin/aturan` form | tambah aturan + pencarian produk + pilih/kosongkan | berhasil; aturan uji dibuat lalu dihapus lewat UI |
| `/admin` sebagai user biasa | pesan "Halaman ini hanya untuk admin" | berhasil |

Pemeriksaan overflow horizontal: `document.documentElement.scrollWidth === clientWidth` pada
katalog, kuesioner, hasil, riwayat, admin, login, dan register; tidak ada elemen yang melewati
lebar viewport. Grid produk 1 kolom di ponsel, 2 kolom di tablet, 3–4 kolom di desktop. Screenshot
mobile 390×844 tersedia di `docs/screenshots/18-mobile-landing.png`.

### 4.1 Audit menyeluruh (25 Desember 2026)

Dijalankan otomatis dengan Chrome headless + Chrome DevTools Protocol pada build produksi
(`http://127.0.0.1:3100`). Tidak ada error console yang tercatat.

| Pemeriksaan | Hasil nyata |
|---|---|
| Katalog awal | 24 kartu produk |
| Pencarian “niacinamide” | 2 produk |
| Filter kategori **Pelembap** | 6 produk, tab aktif “Pelembap” |
| Filter jenis kulit **Berminyak** | 22 produk |
| Detail produk pertama | judul “Bright Stuff Niacinamide Oxyceramide Facial Cleanser 100ml”, gambar termuat, tombol kuesioner ada |
| Submit kuesioner 5 langkah | diarahkan ke `/hasil/17`, `result_mode: rule_match`, 3 item + rutinitas |
| Riwayat setelah submit | 9 kartu untuk akun pengguna demo |
| Bandingkan hasil | 2 pilihan, 2 kolom hasil, catatan netral tampil |
| Tamu membuka `/hasil/8` | API `401`, halaman menampilkan “Silakan masuk terlebih dahulu”, tidak ada data rekomendasi |
| Tamu memanggil API admin | `401` |
| Pengguna biasa memanggil API admin | `403` |
| Pengguna membuka hasil milik akun lain (`#6`) | `403`; hasil milik sendiri `200` |
| Dashboard admin | angka layar cocok dengan `GET /api/admin/dashboard` (24 produk, 3 pengguna, 11 kuesioner, 33 rekomendasi saat audit) |
| Admin produk | 24 baris tabel; modal tambah terbuka; submit kosong menampilkan “Nama produk minimal 2 karakter.” |
| Admin kuesioner | 5 baris; modal tambah terbuka |
| Admin katalog | 24 kartu |
| Admin aturan | 4 kartu; modal tambah terbuka |
| Overflow horizontal 390×844 | landing, kuesioner, riwayat, hasil, login, register, detail: `scrollWidth = clientWidth` |
| Overflow horizontal 1280×900 | semua halaman admin: `scrollWidth = clientWidth` |

Data uji dari audit (hasil kuesioner `#17`) dihapus kembali lewat SQL setelah pengujian, sehingga
database demo kembali ke 10 kuesioner dan 30 rekomendasi. Tidak ada perubahan data permanen.

Kesalahan yang ditemukan saat audit berasal dari **skrip uji**, bukan aplikasi: skrip mencari
tombol kategori “Pelembab”, padahal label aplikasi “Pelembap”. Setelah diperbaiki, filter
menampilkan 6 produk sesuai harapan.

---

### 4.2 Simulasi deploy dengan database kosong (25 Desember 2026)

Tujuan: membuktikan aplikasi tidak bergantung pada data lama di komputer lokal. Database sementara
`skinmatch_deploy_check` dibuat di PostgreSQL lokal, diisi lewat `scripts/init-db.mjs` (perintah
yang sama dengan yang akan dipakai untuk Neon), lalu server produksi dijalankan di port 3101
dengan `DATABASE_URL` ke database baru itu.

Output `init-db` (nyata):

```text
[ok] 21 perintah SQL dijalankan (tabel dibuat ulang).
[ok] 2 akun demo dibuat: admin@skinmatch.demo, user@skinmatch.demo
[ok] 24 produk Emina dimasukkan.
[ok] 5 pertanyaan kuesioner dimasukkan.
[ok] 4 contoh aturan rekomendasi dimasukkan.
[ok] 3 contoh riwayat kuesioner dummy dimasukkan.
[verifikasi] tabel : assessments, feedback, products, quiz_questions,
             recommendation_rule_products, recommendation_rules, recommendations, users
[verifikasi] produk : 24, pengguna : 2, pertanyaan : 5, kuesioner : 3
```

Hasil uji API pada server produksi + database kosong:

| Uji | Hasil |
|---|---|
| `GET /` | 200 |
| `GET /api/products` | 24 |
| `GET /api/quiz-questions` | 5 |
| Tamu `GET /api/assessments` | 401 |
| Tamu `GET /api/admin/dashboard` | 401 |
| Register pengguna baru | 201, cookie `sm_session` terpasang, role `user` |
| Submit kuesioner | 201, 3 item, mode `rule_match` |
| Detail hasil sendiri | 200, 3 item, 2 alasan per produk, rutinitas `morning` + `night` |
| Riwayat pengguna baru | 1 |
| Login admin demo | 200 |
| Dashboard admin | produk 24, pengguna 3, kuesioner 4, rekomendasi 12 |
| Admin submit kuesioner | 403 "Admin tidak mengisi kuesioner..." |

Database sementara dihapus setelah uji; data demo utama (10 kuesioner, 30 rekomendasi) tidak
berubah.

---

### 4.3 Pemeriksaan aksesibilitas (25 Desember 2026)

Diuji dengan Chrome headless + Chrome DevTools Protocol pada build produksi. Skrip membaca
DOM dan `getComputedStyle` untuk 18 keadaan halaman: landing, detail, kuesioner tamu, kuesioner
pengguna, login, register, riwayat tamu, riwayat pengguna, hasil, lima halaman admin, keadaan
admin untuk tamu, serta tiga halaman mobile.

Yang diperiksa: jumlah `h1`, urutan heading, gambar tanpa `alt`, field tanpa label, tombol/tautan
tanpa nama aksesibel, ID ganda, kontras teks (rumus WCAG), dan ukuran target sentuh.

| Pemeriksaan | Sebelum perbaikan | Sesudah perbaikan |
|---|---|---|
| Pelanggaran kontras teks | 43 temuan di 7 halaman | 0 |
| Halaman tanpa tepat satu `h1` | 2 (login punya 2; admin tamu 0) | 0 |
| Tombol tanpa nama aksesibel | 9 (ikon hapus di admin) | 0 |
| Target sentuh < 24px | 12 halaman | 4 halaman, hanya tautan di dalam kalimat (pengecualian WCAG 2.5.8) |
| ID ganda | 0 | 0 |
| Field tanpa label | 0 | 0 |
| Gambar tanpa atribut `alt` | 0 | 0 |

Perbaikan yang dilakukan:

- Token kontras: `--color-rose-dark` `#CF5C81` → `#A63E5F`; `--color-persimmon` `#E4572E` →
  `#BC441F`; `--color-ink-soft` `#6C6270` → `#645A68`. Warna latar dan kesan editorial tidak
  berubah, hanya teks kecil menjadi lebih terbaca.
- Cincin fokus memakai rose gelap (kontras > 3:1), bukan rose muda.
- Headline panel kiri halaman login diubah dari `h1` menjadi paragraf agar hanya judul form
  “Masuk ke akunmu” yang menjadi `h1`.
- Tombol hapus ikon di `/admin/kuesioner` dan `/admin/aturan` diberi `aria-label` berisi nama
  pertanyaan/aturan.
- Halaman admin saat bukan admin diberi `h1` tersembunyi “Akses admin SkinMatch”.
- Tautan navigasi dan footer dinaikkan ke minimal 24px.

Sisa temuan hanya tautan yang berada di dalam kalimat (mis. “Masuk atau daftar” pada pesan
peringatan) dan tautan judul produk di panel perbandingan. Keduanya termasuk pengecualian
target ukuran untuk teks inline, bukan tombol mandiri.

### 4.4 Uji alur dengan keyboard saja (25 Desember 2026)

Pengujian end-to-end memakai Chrome headless + CDP: hanya event `Tab`, `Enter`, dan ketikan
teks — tanpa klik mouse sama sekali.

| Skenario | Hasil |
|---|---|
| Login: Tab sampai field email dan password, isi, Tab ke tombol Masuk, Enter | Berhasil, diarahkan ke `/kuesioner` dan nama “Pengguna Demo” tampil |
| Kuesioner: Tab ke opsi, Enter memilih, Tab ke Lanjut, Enter | 5 langkah berhasil; `aria-pressed` menjadi `true`; submit berakhir di `/hasil/19` |
| Perpindahan fokus setelah Lanjut | Fokus pindah ke judul pertanyaan baru (`H2`), mis. “Apa permasalahan utama kulitmu?”; cincin fokus `solid 2px rgb(166, 62, 95)` terlihat |
| Gerbang `?mulai=1`: Tab ke tombol “Isi kuesioner baru”, Enter | Tombol tercapai dan kuesioner langkah 1 terbuka |
| Error konsol selama alur | 0 |

Perbaikan yang menyertai pengujian ini: judul pertanyaan kuesioner diubah dari `legend` menjadi
heading `h2` yang dapat difokuskan (`tabIndex={-1}`), lalu fokus dipindahkan otomatis setiap
langkah berubah. Pembaca layar langsung membacakan pertanyaan berikutnya dan pengguna keyboard
tidak “kehilangan” posisi setelah tombol Lanjut berganti.

### 4.5 Uji asap otomatis `npm run smoke` (25 Desember 2026)

Skrip `scripts/smoke.mjs` dipakai untuk memeriksa aplikasi yang sedang berjalan — lokal maupun
hasil deploy — tanpa dependency tambahan (hanya `fetch` bawaan Node). Perintah dan output nyata
terhadap build produksi lokal:

```text
> npm run smoke

Uji asap ke http://127.0.0.1:3100

OK     Landing / — status 200
OK     GET /api/products — 24 produk
OK     GET /api/quiz-questions — 5 pertanyaan aktif
OK     GET /api/assessments tanpa sesi = 401 — status 401
OK     GET /api/admin/dashboard tanpa sesi = 401 — status 401
OK     POST /api/auth/login demo — status 200, cookie ada
OK     GET /api/assessments dengan sesi — 8 hasil, terbaru #16
OK     Halaman /hasil/16 — status 200
OK     GET /api/admin/dashboard sebagai pengguna = 403 — status 403

9/9 pemeriksaan lolos.
```

Skrip keluar dengan kode 1 bila ada pemeriksaan gagal, sehingga bisa dipakai sebagai syarat
"deploy berhasil" di `docs/DEPLOY.md` §4.1.

### 4.6 Uji asap ke hasil deploy (25 Desember 2026)

Setelah database Neon di-seed dan 4 environment variable diisi di Vercel, uji yang sama dijalankan
ke URL publik. Output nyata:

```text
> npm run smoke -- https://uas-natisha.vercel.app

Uji asap ke https://uas-natisha.vercel.app

OK     Landing / — status 200
OK     GET /api/products — 24 produk
OK     GET /api/quiz-questions — 5 pertanyaan aktif
OK     GET /api/assessments tanpa sesi = 401 — status 401
OK     GET /api/admin/dashboard tanpa sesi = 401 — status 401
OK     POST /api/auth/login demo — status 200, cookie ada
OK     GET /api/assessments dengan sesi — 3 hasil, terbaru #1
OK     Halaman /hasil/1 — status 200
OK     GET /api/admin/dashboard sebagai pengguna = 403 — status 403

9/9 pemeriksaan lolos.
```

Sebelum variabel diisi, `/api/products` dan `/api/quiz-questions` mengembalikan **500**; setelah
redeploy keduanya **200**. Jumlah hasil 3 karena database Neon baru di-seed (data lokal berisi 10
hasil karena sudah dipakai untuk uji).

### 4.7 Uji alur nyata di produksi (26 Desember 2026)

Diuji langsung di <https://uas-natisha.vercel.app>:

| Alur | Hasil nyata |
|---|---|
| Login pengguna demo | Berhasil, header berubah menjadi "Pengguna Demo" + tombol Keluar |
| Kuesioner 5 langkah | Setiap langkah pindah; selesai diarahkan ke `/hasil/4` |
| Halaman hasil | 3 kartu produk, kecocokan 73% (produk teratas), alasan, ringkasan profil, rutinitas |
| Riwayat | 4 hasil tampil, terbaru di atas; "Bandingkan" menampilkan #1 dan #4 berdampingan |
| Dashboard admin | 200; total 24 produk, 2 pengguna, 4 kuesioner, 12 rekomendasi (angka dari DB) |
| CRUD produk (API) | `POST` 201, `PATCH` 200, `DELETE` 200; jumlah produk 24 → 25 → 24 |
| Data admin lain | 5 pertanyaan kuesioner, 4 aturan (tidak diubah di produksi) |

Data uji dihapus setelah pemeriksaan: kuesioner #4 dihapus lewat SQL terbatas
(`delete from assessments where id = 4`), produk uji dihapus lewat API. Isi akhir database Neon:
24 produk, 2 pengguna, 5 pertanyaan, 4 aturan, 3 kuesioner, 9 rekomendasi.

---

## 5. Evaluasi AI (`npm run eval`, output nyata)

```text
Jumlah profil uji     : 20 (data dummy kombinasi kuesioner)
Jumlah produk katalog : 24 (data dummy)
Jumlah aturan bonus   : 4 (dari data/recommendation-rules.json)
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

1. Uji fungsional lengkap dilakukan di lokal; di hosting publik (Vercel + Neon) sudah diuji ulang
   alur utama + 9 pemeriksaan uji asap, tetapi belum diuji pada banyak pengguna/perangkat nyata.
2. Upload gambar disimpan di filesystem; di hosting serverless file bisa hilang setelah redeploy.
   Untuk produksi gunakan kolom URL gambar.
3. Tabel admin (produk & kuesioner) memakai `overflow-x-auto` pada layar sempit; konten tetap
   dapat diakses dengan menggeser tabel.
4. Fitur rating/feedback sudah dihapus dari UI dan API; tabel `feedback` masih ada di schema.
5. Rekomendasi bersifat panduan, bukan diagnosis medis.
6. Kategori toner/serum/masker belum ada produknya karena listing resmi yang terverifikasi belum
   lengkap. Chip kategori tetap tampil mengikuti daftar kategori sistem, sehingga memilih
   Toner/Serum/Perawatan akan menampilkan keadaan kosong (bukan galat). Rutinitas otomatis melewati
   kategori yang tidak tersedia.
