# LAPORAN PROYEK — SkinMatch L'Oréal

| Item | Isi |
|---|---|
| Judul | SkinMatch L'Oréal — Sistem Rekomendasi Produk Perawatan Kulit Berbasis Kuesioner dan Cosine Similarity |
| Mata kuliah | AI dalam Bisnis — UAS (proyek individu, **Opsi A**) |
| Nama / NIM | ____________________________ / ____________________________ |
| Tanggal | 24 Desember 2026 |
| Status | Aplikasi selesai dibangun & diuji lokal; **deploy online belum dilakukan** (menunggu akun) |

> **Pernyataan:** proyek ini adalah prototipe akademik, **bukan diagnosis medis**, dan **tidak
> terafiliasi** dengan L'Oréal. Semua produk, harga, akun, rating, dan profil uji adalah **DATA
> DUMMY**. Angka dampak bisnis yang tidak terukur ditandai **ASUMSI** dan disajikan sebagai
> skenario, bukan hasil nyata.

---

## Ringkasan Eksekutif

Pelanggan sering bingung memilih produk perawatan kulit karena pilihan banyak, istilah kandungan
teknis, dan kebutuhan kulit tiap orang berbeda. **SkinMatch** adalah aplikasi web yang mengubah
kebingungan itu menjadi keputusan dalam kurang dari dua menit: pengguna menjawab **7 pertanyaan**
(jenis kulit, keluhan, sensitivitas, budget, tekstur, preferensi bebas parfum, riwayat iritasi),
lalu sistem menampilkan **3 produk** beserta **skor kemiripan** dan **alasan** yang bisa dibaca.

Fitur AI berupa *content-based recommendation* dengan **cosine similarity** yang berjalan di server
sendiri (tanpa API berbayar). Pada evaluasi 60 profil dummy, model mencapai **precision@3 = 0.956**
dan **recall@3 = 0.638**, jauh di atas baseline popularitas (**0.561 / 0.379**), dengan
**100% item lolos filter wajib** dan **0 fallback**. Aplikasi sudah diuji end-to-end: 63 langkah
black-box API/UI lulus, termasuk pembatasan role dan kepemilikan data.

---

## A. Analisis Masalah Bisnis

### A.1 Profil Perusahaan

L'Oréal adalah perusahaan kecantikan dan perawatan kulit multinasional asal Prancis. Portofolio
merek yang relevan untuk proyek ini: L'Oréal Paris, Garnier, Vichy, La Roche-Posay, dan CeraVe.
Perusahaan secara aktif mengembangkan personalisasi berbasis AI: akuisisi **ModiFace**, lalu
**Vichy SkinConsultAI** (2019), **Skin Genius** (L'Oréal Paris), **Youth Finder** (Lancôme), dan
**Skin Age Scan** (Biotherm).

Bukti bahwa personalisasi menjadi prioritas (sumber publik, dicek Tahap 1):

1. L'Oréal, *Behind The Scenes Of The Skin Analyzer Apps* —
   <https://www.loreal.com/en/articles/science-and-technology/ri-behind-the-scenes-of-the-skin-analyzer-apps/>
2. L'Oréal, *L'Oréal and ModiFace AI-powered Skin Diagnostic* —
   <https://www.loreal.com/en/news/research-innovation/loreal-and-modiface-an-artificial-intelligencepowered-skin-diagnostic>
3. L'Oréal Finance (profil & skala perusahaan) — <https://www.loreal-finance.com>

### A.2 Masalah

**Masalah utama:** pelanggan bingung memilih produk yang cocok dengan jenis kulit dan keluhannya
ketika dihadapkan pada banyak pilihan produk perawatan kulit.

Penyebab yang dianalisis:

1. **Terlalu banyak pilihan lintas merek** dalam satu grup, dengan harga, tekstur, dan kandungan
   berbeda.
2. **Informasi teknis sulit diterjemahkan** pelanggan awam menjadi keputusan “produk mana yang
   cocok untuk saya”.
3. **Kebutuhan kulit berbeda-beda**: jenis kulit, keluhan utama, sensitivitas, budget, dan
   preferensi tekstur.

Celah yang diambil: alat L'Oréal yang ada berbasis **foto/selfie** dan berfokus pada tanda penuaan.
Proyek ini membuat rekomendasi berbasis **kuesioner teks** sebagai langkah sebelum membeli —
tanpa foto, tanpa klaim medis.

### A.3 Dampak Bisnis (ASUMSI)

Angka berikut adalah **asumsi awal** untuk kerangka KPI, bukan hasil pengukuran:

- Waktu memilih produk 10–15 menit; sebagian pelanggan menunda atau batal membeli.
- Salah beli meningkatkan retur/penukaran dan ulasan negatif.
- Pengalaman kurang personal mengurangi peluang cross-selling antar merek.
- Pertanyaan berulang ke customer service: “produk apa yang cocok untuk kulit saya?”.

---

## B. Kebutuhan dan Solusi

### B.1 Ruang Lingkup

**Dibuat:** landing page, katalog publik, register/login/logout, kuesioner 7 pertanyaan, rekomendasi
AI top-3 + skor + alasan, riwayat & detail hasil, rating 1–5, dashboard admin, CRUD produk admin,
tampilan responsif, validasi server, empty/error state, label data dummy & disclaimer.

**Tidak dibuat:** keranjang/checkout/pembayaran, analisis foto, diagnosis medis, integrasi sistem
L'Oréal asli, verifikasi email/lupa password/OAuth/2FA, notifikasi, chatbot, aplikasi mobile native,
manajemen stok, API berbayar, data pengguna asli.

### B.2 Peran dan Hak Akses

| Peran | Boleh | Tidak boleh |
|---|---|---|
| Tamu | Lihat landing & katalog aktif, daftar, login | Isi kuesioner, lihat riwayat, beri rating, akses admin |
| Pengguna | Semua hak tamu + kuesioner, hasil & riwayat **miliknya**, rating **miliknya** | Akses admin, melihat data pengguna lain |
| Admin | Semua hak tamu + CRUD produk + dashboard | Mengubah hasil/rating orang lain, melihat password |

Aturan ditegakkan **di server** (bukan hanya menyembunyikan menu): endpoint terlindungi mengembalikan
**401** bila belum login dan **403** bila role/kepemilikan tidak sesuai.

### B.3 Kebutuhan Utama

- **Fungsional:** registrasi & login aman; kuesioner tervalidasi; rekomendasi tersimpan; riwayat;
  rating upsert; CRUD produk; dashboard dari database; evaluasi AI.
- **Non-fungsional:** Bahasa Indonesia sederhana; responsif 360px–desktop; API rekomendasi < 2 detik;
  password bcrypt; cookie HttpOnly; query parameterized; rahasia tidak masuk repo; tidak ada data
  pribadi asli; tidak ada klaim medis.

### B.4 Indikator Keberhasilan: target vs hasil

| Indikator | Target | Hasil nyata | Status |
|---|---|---|---|
| Skenario uji fungsional lulus | 100% | 63 langkah uji sesuai harapan | Tercapai |
| precision@3 (60 profil dummy) | ≥ 0,80 dan > baseline | **0.956** vs baseline **0.561** | Tercapai |
| Hard-filter pass | 100% | **100.0%** (180/180 item) | Tercapai |
| Waktu respons API rekomendasi | < 2 detik | rata-rata **31.2 ms**, maks **82.1 ms** (lokal) | Tercapai |
| Kepuasan pengguna (rating ≥ 4,0) | ≥ 4,0 | **belum diuji pengguna nyata** | Belum terukur |
| Waktu memilih < 2 menit | < 2 menit | alur kuesioner 7 langkah; **belum diukur dengan pengguna** | Belum terukur |

---

## C. Perancangan Sistem

### C.1 Arsitektur

Satu proyek **Next.js (full-stack)**:

- **Frontend:** halaman React/TypeScript + Tailwind CSS; semua halaman *client component* yang
  memanggil API dengan `fetch` (alur mudah dijelaskan: browser → API → database).
- **Backend:** *Route Handlers* di `src/app/api/**/route.ts`; validasi, cek role, dan query SQL ada
  di sini.
- **Database:** PostgreSQL; driver `postgres` (postgres.js) dengan *tagged template* (parameterized).
  Satu driver dipakai untuk PostgreSQL lokal saat pengembangan dan Neon saat deploy.
- **AI:** fungsi murni `src/lib/recommender.ts`, dipanggil API dan skrip evaluasi — tidak ada model
  eksternal, tidak ada API berbayar, hasil deterministik.

```text
Browser (React)
   │ fetch JSON
   ▼
Route Handler Next.js ── validasi & cek sesi/role
   │                         │
   │ sql`...` (parameter)    │ recommend(products, quiz)
   ▼                         ▼
PostgreSQL              recommender.ts (cosine similarity)
```

### C.2 Model Data (6 tabel)

| Tabel | Isi penting |
|---|---|
| `users` | id, nama, email unik, `password_hash` bcrypt, role (`user`/`admin`) |
| `products` | 24 produk dummy: merek, kategori, harga, jenis kulit, keluhan, kandungan, tekstur, bebas parfum/alkohol, popularitas, `is_active` |
| `assessments` | jawaban kuesioner pengguna + `result_mode` (`cosine`/`popular_fallback`/`no_candidate`) |
| `recommendations` | hasil top-3 per assessment: produk, peringkat, skor, alasan (JSON) |
| `feedback` | rating 1–5 unik per (assessment, produk), waktu dibuat/diubah |
| `quiz_questions` | teks 7 pertanyaan (`title`, `help`) dan label pilihan (JSON); nilai pilihan tetap dan hanya teks yang bisa diubah admin |

### C.3 Rancangan AI

1. **Filter wajib** — produk aktif, harga ≤ budget, jenis kulit cocok, dan bebas parfum bila diminta
   atau dibutuhkan (preferensi bebas parfum, sensitivitas tinggi, atau pernah iritasi).
2. **Vektor 10 dimensi** — 8 keluhan (bobot 3), bebas alkohol (bobot 1,5 bila sensitivitas tinggi
   atau pernah iritasi), tekstur ringan (bobot 1 bila diminta).
3. **Cosine similarity berbobot** antara vektor pengguna dan vektor produk:
   `cos(U,P) = Σ(wᵢ·Uᵢ·Pᵢ) / (√Σ(wᵢ·Uᵢ²) · √Σ(wᵢ·Pᵢ²))`.
4. **Urutkan** skor menurun; tie-break popularitas lalu id; ambil 3 teratas.
5. **Mode hasil:**
   - `cosine` — ada skor > 0.
   - `popular_fallback` — kandidat ada tetapi semua skor 0 → urut popularitas, skor `null`,
     UI memberi banner penjelasan.
   - `no_candidate` — filter wajib tidak menyisakan kandidat → hasil kosong + saran menaikkan
     budget/mengubah jawaban; assessment tetap tersimpan.
6. **Alasan** dibuat dari fakta yang benar-benar cocok (jenis kulit, keluhan, bebas parfum/alkohol,
   tekstur), maksimal 4 butir.

**Mengapa bukan LLM/API berbayar:** gratis, offline, deterministik, bisa diukur dengan metrik, dan
mudah dijelaskan. Ini penting karena tugas menilai fitur AI yang benar-benar berjalan serta
transparan, bukan output yang “dikarang”.

### C.4 Alur Pengguna

Landing → daftar/login → kuesioner 7 langkah (satu pertanyaan per layar, progress terlihat) →
hasil 3 kartu produk + skor + alasan + rating → riwayat → buka detail lagi. Admin: dashboard →
kelola produk (tambah/ubah/aktif-nonaktif/hapus) → kelola teks kuesioner (judul, penjelasan,
label pilihan). Admin tidak mengisi kuesioner; API menolak dengan 403.

---

## D. Implementasi

### D.1 Fitur yang Berjalan

- **Publik:** landing, katalog 24 produk (filter 6 kategori + pencarian), login/register.
- **Pengguna:** kuesioner 7 langkah; hasil top-3; riwayat; rating bintang; detail hasil hanya untuk
  pemilik; admin boleh melihat (read-only).
- **Admin:** dashboard (total pengguna, kuesioner, rating, rata-rata rating, 5 produk terpopuler,
  sebaran jenis kulit), CRUD produk dengan validasi dan konfirmasi hapus, serta editor teks
  kuesioner (7 pertanyaan, label pilihan). Admin tidak bisa mengisi kuesioner (menu disembunyikan
  dan API membalas 403).
- **Mode AI:** ketiga mode diuji nyata lewat API (cosine, popular_fallback, no_candidate).

### D.2 Keamanan yang Diuji

| Aspek | Implementasi | Bukti uji |
|---|---|---|
| Password | bcrypt 10 rounds; API tidak mengembalikan hash | hash `$2b$10$…`; respons user tanpa hash |
| Sesi | JWT HS256 di cookie `sm_session`; HttpOnly, SameSite=Lax, Secure di produksi, 7 hari | header `Set-Cookie` nyata |
| Validasi | semua input divalidasi di server | 422 + pesan Indonesia (mis. password < 8, keluhan kosong, harga 500) |
| Otorisasi | cek role & kepemilikan di server | 401 tanpa login; 403 saat mengakses data pengguna lain; 403 untuk non-admin di endpoint admin |
| SQL injection | tagged template parameterized | tidak ada string SQL dari input pengguna |
| Rahasia | `.env*` di `.gitignore`, hanya `.env.example` | `.env.local` tidak pernah masuk riwayat Git |

### D.3 Bukti Tampilan

- `docs/screenshots/01-landing.png` — landing page.
- `docs/screenshots/02-hasil-rekomendasi.png` — hasil 3 rekomendasi + skor + alasan.
- `docs/screenshots/03-dashboard-admin.png` — dashboard admin dari data nyata.

Daftar screenshot yang masih perlu diambil (katalog, kuesioner, login, riwayat, kelola produk,
tampilan mobile) ada di `docs/SCREENSHOT.md`.

### D.4 Cara Menjalankan & Reproduksi

```powershell
npm install
npm run db:init     # buat ulang 6 tabel + 24 produk + 2 akun demo + 7 teks kuesioner
npm run build
npm run start       # http://localhost:3000
npm run eval        # evaluasi AI vs baseline
```

Akun demo: `admin@skinmatch.demo` / `admin1234` dan `user@skinmatch.demo` / `user1234`.

---

## E. Evaluasi Fitur AI

### E.1 Metode

- **Data:** 60 profil kuesioner dummy (10 normal, 12 kering, 12 berminyak, 12 kombinasi,
  14 sensitif) × 24 produk dummy.
- **Label relevan:** produk dianggap relevan jika **lolos filter wajib** dan **menargetkan ≥ 1
  keluhan** yang dipilih profil. Label dihitung dengan aturan deterministik dari atribut produk
  dummy (ground truth dummy); setiap profil dijamin ≥ 2 produk relevan.
- **Metrik:** precision@3, recall@3, hard-filter pass rate, jumlah fallback.
- **Pembanding:** baseline popularitas (3 produk terpopuler yang lolos filter wajib).
- **Bobot** (keluhan 3, alkohol 1,5, tekstur 1) ditetapkan sebelum evaluasi dan **tidak disetel**
  setelah melihat data uji.

### E.2 Hasil (output nyata `npm run eval`)

| Metode | precision@3 | recall@3 |
|---|---|---|
| **Model cosine similarity** | **0.956** | **0.638** |
| Baseline popularitas | 0.561 | 0.379 |

- Hard-filter pass: **100.0%** (semua 180 item lolos syarat wajib).
- Fallback `popular_fallback`: **0 dari 60** profil.
- Target precision@3 ≥ 0,80: **tercapai**; model > baseline: **ya**.

Per jenis kulit (model / baseline):

| Jenis kulit | n | P@3 model | P@3 baseline | R@3 model | R@3 baseline |
|---|---|---|---|---|---|
| Normal | 10 | 0.967 | 0.467 | 0.570 | 0.277 |
| Kering | 12 | 0.917 | 0.639 | 0.646 | 0.471 |
| Berminyak | 12 | 1.000 | 0.694 | 0.640 | 0.431 |
| Kombinasi | 12 | 1.000 | 0.472 | 0.604 | 0.272 |
| Sensitif | 14 | 0.905 | 0.524 | 0.707 | 0.419 |

### E.3 Pembahasan & Analisis Kesalahan

- Cosine mengungguli baseline karena mempertimbangkan **keluhan, sensitivitas, dan tekstur**;
  baseline hanya popularitas sehingga sering merekomendasikan produk yang tidak menargetkan keluhan.
- **8 dari 60 profil** (N07, D01, D04, D12, S02, S03, S07, S14) mendapat precision@3 = 0.667 karena
  katalog dummy hanya menyediakan **2 produk relevan** untuk profil tersebut; peringkat ke-3 lolos
  filter wajib tetapi tidak menargetkan keluhan.
- **Keterbatasan data:** tidak ada produk dummy yang sekaligus menyasar kulit **sensitif** dan
  keluhan **jerawat**. Kombinasi itu menghasilkan `no_candidate` dengan pesan jelas, bukan error.
- Recall@3 0.638 terjadi karena beberapa profil punya banyak produk relevan (hingga 14), sehingga
  mustahil semuanya masuk 3 teratas.

### E.4 Ancaman terhadap Validitas

Label dibuat dari atribut produk yang sama dengan yang dipakai model → evaluasi mengukur
**konsistensi internal**, bukan kepuasan pengguna nyata. Belum ada uji A/B atau validasi 3–5
responden. Angka ini tidak boleh diklaim sebagai bukti peningkatan penjualan.

---

## F. Dampak Bisnis dan KPI

### F.1 KPI yang Sudah Terukur (bukan asumsi)

| KPI | Nilai | Cara ukur |
|---|---|---|
| precision@3 model | 0.956 | `npm run eval`, 60 profil dummy |
| recall@3 model | 0.638 | idem |
| Hard-filter pass | 100% | idem |
| Waktu respons API rekomendasi | rata-rata 31.2 ms (maks 82.1 ms) | 5 permintaan lokal, `performance.now()` |
| Kelulusan uji fungsional | 63 langkah sesuai harapan | uji black-box API + UI (`PENGUJIAN.md`) |
| Biaya layanan AI | Rp0 | model lokal, tanpa API berbayar |

### F.2 KPI Bisnis: Rumus & Skenario (ASUMSI)

Nilai input di bawah **belum diukur**; tabel ini adalah kerangka pengukuran agar pilot nyata bisa
menghitung dampak secara jujur.

| KPI | Rumus | Input skenario (ASUMSI) | Hasil skenario |
|---|---|---|---|
| Waktu memilih produk | rata-rata waktu sesi sebelum keputusan | 10–15 menit → target < 2 menit | penghematan 8–13 menit/pengguna |
| Penurunan pertanyaan CS | pertanyaan CS/bulan × % penurunan | 1.000 sesi/bulan; 20% bertanya ke CS; turun 40% | 80 pertanyaan lebih sedikit/bulan |
| Konversi tambahan | sesi × selisih konversi × AOV | 1.000 sesi; +2 poin persentase; AOV Rp250.000 | +Rp5.000.000/bulan (skenario) |
| Penurunan retur | retur/bulan × % penurunan | 100 retur/bulan; turun 20% | 20 retur lebih sedikit/bulan |
| Kepuasan rekomendasi | rata-rata rating 1–5 | target ≥ 4,0 | belum terukur (butuh pengguna nyata) |

> Semua angka di §F.2 adalah **ilustrasi perhitungan**, bukan hasil. Laporan tidak mengklaim
> dampak nyata sebelum ada pilot dan pengukuran.

### F.3 Rencana Pengukuran Pilot (2 minggu)

1. Rilis ke 50–100 pengguna (mahasiswa/kenalan), bagi 2 kelompok: dengan rekomendasi vs katalog biasa.
2. Ukur: penyelesaian kuesioner, waktu sampai membuka produk, klik produk, rating, pertanyaan CS.
3. Bandingkan dengan baseline; hitung KPI di §F.2 memakai data nyata.
4. Perbaiki katalog bila `no_candidate`/fallback sering muncul.

---

## G. Etika, Privasi, dan Keterbatasan

**Etika & privasi:** tidak memakai foto/selfie, tidak meminta data sensitif, semua akun & rating
dummy, disclaimer “bukan diagnosis medis” di halaman hasil dan footer, tidak ada klaim
menyembuhkan, nama merek hanya konteks simulasi dan dinyatakan tidak terafiliasi.

**Keterbatasan teknis & akademik:**

1. Deploy online belum dilakukan (butuh akun Neon/GitHub/Vercel); aplikasi berjalan lokal.
2. Evaluasi memakai ground truth dummy dari atribut yang sama; belum ada pengguna nyata.
3. Katalog dummy belum punya produk jerawat untuk kulit sensitif.
4. 8 profil hanya punya 2 produk relevan → batas precision@3 0.667.
5. Rating pengguna belum cukup untuk menyimpulkan kepuasan (uji hanya data dummy).
6. Belum ada fitur lupa password, verifikasi email, atau notifikasi (di luar ruang lingkup).

---

## H. Kesimpulan

SkinMatch menunjukkan bahwa masalah bisnis nyata — kebingungan memilih produk perawatan kulit —
dapat dijawab dengan sistem yang sederhana, transparan, dan terukur: kuesioner 7 pertanyaan,
filter wajib, cosine similarity 10 dimensi, dan penjelasan alasan. Model mencapai **precision@3
0.956**, melampaui target 0,80 dan baseline popularitas 0.561, dengan **100% kepatuhan filter wajib**.
Aplikasi sudah berjalan end-to-end dengan pembatasan role yang diuji. Langkah berikutnya adalah
deploy online dan pilot dengan pengguna nyata untuk mengukur KPI bisnis secara jujur.

---

## Lampiran

### L.1 Perintah & Bukti

```text
npm run lint       exit 0
npm run typecheck  exit 0
npm run build      exit 0 (16 route)
npm run eval       precision@3 0.956 | recall@3 0.638 | hard-filter 100% | fallback 0/60
POST /api/assessments (5x)  rata-rata 31.2 ms
```

Detail lengkap: `docs/PENGUJIAN.md` (63 langkah uji + output), `docs/AGENT_LOG.md` (riwayat kerja).

### L.2 Riwayat Commit (Git lokal)

```text
3ed302d docs: tambah dokumen perencanaan Tahap 2 (PRD, DESIGN, RENCANA, AGENT_LOG)
4ffc733 feat(db): skema 5 tabel, 24 produk dummy, dan skrip seed
f76a8ee feat(ai): mesin rekomendasi cosine similarity, 60 profil uji, dan skrip evaluasi
01e252b feat: autentikasi, API, dan halaman SkinMatch (kuesioner, hasil, rating, admin)
7a84080 fix(ui): rapikan navbar agar tidak meluap di layar sempit
68b94f3 chore: tambah file konfigurasi proyek dan contoh environment
cc18944 docs: tambah README cara pasang, menjalankan, akun demo, dan deploy
fb1401f docs: sesuaikan rancangan dengan driver postgres dan status Tahap 3
e676fae docs: catat hasil pengujian API, UI, evaluasi AI, dan screenshot
```

### L.3 File Penting

| File | Fungsi |
|---|---|
| `src/lib/recommender.ts` | seluruh logika AI (filter, vektor, cosine, alasan, mode) |
| `src/lib/auth.ts`, `validation.ts`, `db.ts` | sesi/JWT, validasi, koneksi database |
| `src/app/api/**/route.ts` | 11 route handler API |
| `src/app/**/page.tsx` | 9 halaman |
| `scripts/init-db.mjs`, `db/schema.sql` | skema + seed data dummy |
| `scripts/eval-recommender.ts`, `data/eval_profiles.json` | evaluasi AI |
| `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md` | bukti uji & riwayat kerja |

### L.4 Daftar Pustaka

1. L'Oréal. *Behind The Scenes Of The Skin Analyzer Apps.*
   <https://www.loreal.com/en/articles/science-and-technology/ri-behind-the-scenes-of-the-skin-analyzer-apps/>
2. L'Oréal. *L'Oréal and ModiFace AI-powered Skin Diagnostic.*
   <https://www.loreal.com/en/news/research-innovation/loreal-and-modiface-an-artificial-intelligencepowered-skin-diagnostic>
3. L'Oréal Finance. <https://www.loreal-finance.com>
4. Dokumentasi internal: `docs/PRD.md`, `docs/DESIGN.md`, `docs/PENGUJIAN.md`.

> Catatan: sumber di atas dipakai untuk konteks masalah dan fakta perusahaan. Seluruh data produk,
> harga, pengguna, dan hasil uji adalah data dummy buatan proyek.
