# AGENT_LOG — Catatan Kerja Bersama AI Coding Agent

Format tiap entri: **Tanggal — Tahap/Fitur — Prompt mahasiswa — Yang dikerjakan — Hasil/bukti —
Error — Perbaikan — File**. Entri ditulis jujur setelah langkah selesai.

---

## 2026-12-24 — Tahap 1 (Ide) — 5 ide proyek lintas industri

- **Prompt mahasiswa:** Peran system analyst/architect/mentor; profil pemula, 1 hari, gratis,
  minat L'Oréal (masalah: pelanggan bingung memilih produk sesuai jenis kulit; rekomendasi
  berdasarkan kuesioner kulit); minta 5 ide dari perusahaan & industri berbeda dengan skor;
  kerjakan satu tahap lalu berhenti.
- **Yang dikerjakan:** Membaca PDF soal (`Soal UAS AI dalam Bisnis.pdf`) via ekstraksi teks;
  mencari sumber pendukung lewat web search; menyusun 5 ide: L'Oréal (Opsi A, rekomendasi
  kuesioner), Grab (forecast permintaan), Philips (prediksi no-show), Airbnb (rekomendasi harga),
  HSBC (skor kredit UMKM); skor 4 kriteria; rekomendasi Ide 1 L'Oréal (total 36/40).
- **Hasil/bukti:** Sumber utama yang dicek: artikel loreal.com tentang SkinConsultAI/Skin Genius,
  blog Philips (studi kasus BMC), blog Grab (AI ride guidance), IEEE Spectrum & blog Airbnb,
  artikel HSBC tentang AI MSME lending. Angka dampak yang tanpa sumber ditandai ASUMSI.
- **Error:** Alat `read` tidak bisa membaca PDF langsung; Python/Node tidak ada di komputer.
- **Perbaikan:** Mengunduh `pdfbox-app-3.0.3.jar` dari Maven Central, ekstrak teks PDF dengan Java 17
  (berhasil). Ditemukan noise karakter `?` pada sebagian huruf karena font PDF — isi tetap terbaca.
- **File:** tidak ada file proyek yang diubah (jawaban di chat).
- **Keputusan mahasiswa:** memilih **Ide 1 (L'Oréal)** lalu mengetik "LANJUT".

---

## 2026-12-24 — Tahap 2 (Spesifikasi) — PRD, DESIGN, AGENTS, RENCANA

- **Prompt mahasiswa:** "1 LANJUT" — memilih Ide 1 L'Oréal dan melanjutkan ke Tahap 2
  (spesifikasi, belum menulis kode aplikasi).
- **Yang dikerjakan:**
  - Mengecek isi folder kerja; ditemukan proyek lain **NestlAc Smart Expiry** (Java) di folder
    induk. Diputuskan proyek baru dibuat di subfolder `loreal-skinmatch/` agar tidak mengganggu
    proyek lama.
  - Mengecek alat: Java 17 ada; **Node.js, npm, git, gh belum terpasang**; `winget` tersedia;
    internet tersedia (unduh PDFBox & cek nodejs.org berhasil).
  - Menulis `docs/PRD.md`, `docs/DESIGN.md`, `AGENTS.md`, `docs/RENCANA.md`, dan file ini.
  - Merapikan kuesioner dari 8 menjadi **7 pertanyaan** agar semua input dipakai model
    (PRD §11 dan DESIGN §8).
- **Hasil/bukti:** File berhasil dibuat (daftar di bawah). **Belum ada kode aplikasi yang
  dijalankan**, belum ada database, belum ada angka hasil uji/evaluasi. Semua target tertulis
  sebagai target, bukan hasil.
- **Error:** tidak ada error pembuatan file. Catatan keterbatasan lingkungan: Node/Git belum ada →
  dicatat sebagai langkah pertama Tahap 3 di `AGENTS.md` dan `docs/RENCANA.md`.
- **Perbaikan:** menambahkan rencana instalasi Node/Git (winget/zip portable) dan rencana
  alternatif akun Neon/Vercel di `docs/RENCANA.md` §5–6.
- **File:**
  - `loreal-skinmatch/docs/PRD.md`
  - `loreal-skinmatch/docs/DESIGN.md`
  - `loreal-skinmatch/docs/RENCANA.md`
  - `loreal-skinmatch/AGENTS.md`
  - `loreal-skinmatch/docs/AGENT_LOG.md`
- **Keputusan yang menunggu mahasiswa (sebelum Tahap 3):**
  1. Siap membuat akun Neon, GitHub, dan Vercel saat diminta?
  2. Boleh agen memasang Node.js LTS & Git lewat `winget` (atau zip portable bila gagal)?
  3. Konfirmasi stack: Next.js + Tailwind + Neon Postgres + Vercel.

---

## 2026-12-24 — Tahap 3.1 (Setup proyek & Git)

- **Prompt mahasiswa:** "LANJUT sampai tahap pembuatan sistem" (melanjutkan dari Tahap 2 yang selesai).
- **Yang dikerjakan:**
  - Memasang alat portable ke `%TEMP%\opencode\tools` (bukan installer global): Node.js v26.15.1
    (zip), MinGit 2.56.1 (zip), PostgreSQL 18.7 (zip) — karena `winget`/hak admin tidak dipakai.
  - `initdb` PostgreSQL dengan data di `%TEMP%\opencode\tools\pgdata`, auth `trust`, lalu menjalankan
    server di `127.0.0.1:55432`.
  - Scaffold Next.js 16.5.3 (App Router, TypeScript strict, Tailwind CSS v4) dengan `create-next-app`
    ke folder sementara, lalu menyalin isinya ke `loreal-skinmatch/` agar dokumen Tahap 2 tidak tertimpa.
  - `git init -b main` di `loreal-skinmatch/`, konfigurasi `user.name`/`user.email` lokal, cek
    `.gitignore` (`.env*`, `!.env.example`, `node_modules`, `.next`).
  - Environment: `.env.local` (tidak di-commit) berisi `DATABASE_URL=postgresql://postgres@127.0.0.1:55432/postgres`,
    `DATABASE_SSL=false`, `SESSION_SECRET` acak 48 karakter, `COOKIE_SECURE=false`. `.env.example` di-commit.
- **Hasil/bukti:** `node -v` → v26.15.1; `git --version` → 2.56.1; PostgreSQL menerima koneksi di
  port 55432; `npm run build` sukses; commit awal proyek `3ed302d docs: tambah dokumen perencanaan Tahap 2`.
- **Error:** PowerShell memblokir `npx.ps1`/`npm.ps1` (execution policy) → selalu pakai `npm.cmd`/`npx.cmd`.
  `npx` juga tidak menemukan `node` bila PATH sesi belum memuat folder Node portable.
- **Perbaikan:** Menambahkan folder `node\node-v26.15.1-win-x64` dan `git\cmd` ke `$env:Path` tiap sesi;
  memanggil `npm.cmd`, bukan `npm`.
- **File:** `.env.example`, `.gitignore`, `package.json`, `package-lock.json`, `next.config.ts`,
  `tsconfig.json`, `eslint.config.mjs`, `public/`, `src/app/*` (scaffold).

---

## 2026-12-24 — Tahap 3.2 (Database & data dummy)

- **Prompt mahasiswa:** (lanjutan perintah yang sama; agen bekerja per langkah lalu melapor).
- **Yang dikerjakan:**
  - `db/schema.sql`: 5 tabel (`users`, `products`, `assessments`, `recommendations`, `feedback`)
    dengan constraint, foreign key, index, dan urutan `DROP`→`CREATE` agar bisa dijalankan ulang.
  - `data/products.json`: 24 produk dummy (6 kategori, 5 jenis kulit, 8 keluhan, harga Rp45.000–Rp385.000).
  - `scripts/init-db.mjs`: menjalankan `db/schema.sql`, menghitung hash `bcryptjs` untuk 2 akun demo,
    menyisipkan 24 produk, mereset sequence, lalu memverifikasi jumlah tabel/baris.
  - Rencana awal memakai driver `@neondatabase/serverless`; diganti ke `postgres` (postgres.js) agar
    satu driver bisa dipakai untuk PostgreSQL lokal maupun Neon (`prepare: false`, SSL dari `DATABASE_SSL`).
- **Hasil/bukti:** `node --env-file=.env.local scripts/init-db.mjs` →
  `[ok] 14 perintah SQL dijalankan (tabel dibuat ulang)`; `[ok] 2 akun demo dibuat`; `[ok] 24 produk dummy dimasukkan`;
  `[verifikasi] tabel : assessments, feedback, products, recommendations, users`; produk 24, pengguna 2.
  Hash password tersimpan berawalan `$2b$10$`.
- **Error:** `psql.exe` tidak ditemukan saat dipanggil lewat path `$t\pg\bin` (kesalahan path sementara di skrip uji)
  → verifikasi DB akhirnya memakai skrip Node + `postgres` dari dalam proyek.
- **Perbaikan:** Verifikasi jumlah baris dilakukan lewat modul `scripts/_check.mjs` sementara (dihapus setelah dipakai).
- **File:** `db/schema.sql`, `data/products.json`, `scripts/init-db.mjs`, `src/lib/db.ts`.
- **Commit:** `4ffc733 feat(db): skema 5 tabel, 24 produk dummy, dan skrip seed`.

---

## 2026-12-24 — Tahap 3.3–3.8 (Auth, API, kuesioner + AI, feedback, dashboard, UI)

- **Prompt mahasiswa:** (lanjutan; fitur dikerjakan berurutan: library → API → halaman → perbaikan lint).
- **Yang dikerjakan:**
  - Library: `types.ts`, `labels.ts`, `validation.ts` (validasi manual, pesan Bahasa Indonesia),
    `auth.ts` (bcrypt + JWT `jose` HS256 di cookie `sm_session` HttpOnly/SameSite=Lax/Secure di produksi,
    `getCurrentUser`/`requireUser`/`requireAdmin`), `api.ts` (helper respons JSON konsisten),
    `recommender.ts` (filter wajib → vektor 10 dimensi berbobot → cosine → alasan; mode `cosine`/`popular_fallback`/`no_candidate`).
  - Route handler API: auth (`register`, `login`, `logout`, `me`), `products` (filter kategori + validasi 422),
    `assessments` (GET riwayat, POST simpan + rekomendasi), `assessments/[id]` (GET detail + cek pemilik/admin),
    `feedback` (POST upsert 1–5, hanya pemilik, produk harus bagian rekomendasi), admin
    (`products` GET/POST, `products/[id]` PATCH/DELETE dengan logika `deleted` vs `deactivated` bila sudah
    direferensikan, `dashboard` agregat dari DB).
  - Halaman: `/`, `/produk`, `/login`, `/register`, `/quiz` (wizard 7 langkah), `/hasil/[id]` (skor, alasan,
    rating bintang, banner per mode), `/riwayat`, `/admin`, `/admin/produk` (tabel + form tambah/ubah + dialog hapus).
    Komponen: `Navbar`, `Footer`, `Alert`, `EmptyState`, `ProductCard`, `RatingStars`, `AdminProductForm`.
  - Database di-seed ulang dengan `init-db.mjs` (tabel + 24 produk + 2 akun demo).
- **Hasil/bukti:** `npm run lint` exit 0, `npm run typecheck` exit 0, `npm run build` exit 0 (16 route/halaman).
- **Error:** 4 error lint `react-hooks/set-state-in-effect` (halaman `admin`, `admin/produk`, `hasil/[id]`, `produk`)
  karena `setLoading(true)` dipanggil sinkron di dalam `useEffect`; variabel `CATEGORIES` tidak terpakai.
- **Perbaikan:** Fetch dipindah ke fungsi `reload()` yang dipanggil dari effect (dengan `reloadKey` untuk memicu
  muat ulang); `CATEGORIES` dihapus; `window.location.href` di Navbar diganti `router.push("/")` + `router.refresh()`.
- **File:** `src/lib/*`, `src/components/*`, `src/app/**` (API + halaman).
- **Commit:** `01e252b feat: autentikasi, API, dan halaman SkinMatch (kuesioner, hasil, rating, admin)`.

---

## 2026-12-24 — Tahap 3.9 (Evaluasi AI + data profil uji)

- **Prompt mahasiswa:** (lanjutan).
- **Yang dikerjakan:**
  - `scripts/eval-recommender.ts`: memanggil `recommend()` yang sama dengan API; membandingkan model cosine
    vs baseline popularitas (3 produk terpopuler yang lolos filter wajib) pada 60 profil dummy; menghitung
    precision@3, recall@3, hard-filter pass, jumlah fallback, ringkasan per jenis kulit, dan status target.
  - `data/eval_profiles.json`: 60 profil dummy (N01–N10, D01–D12, O01–O12, C01–C12, S01–S14) dengan label
    relevan dihitung aturan deterministik (lolos filter wajib **dan** menargetkan ≥ 1 keluhan; setiap profil ≥ 2 relevan).
    Dibuat lewat skrip generator sementara di `%TEMP%` (bukan bagian repo, tidak dipanggil saat runtime).
  - Bobot cosine (keluhan 3, alkohol 1,5, tekstur 1) tidak diubah setelah melihat hasil.
- **Hasil/bukti:** `npm run eval` exit 0 →
  Model cosine **precision@3 = 0.956, recall@3 = 0.638, hard-filter pass = 100.0%**;
  Baseline populer **precision@3 = 0.561, recall@3 = 0.379**; fallback `popular_fallback` 0 dari 60;
  target ≥ 0.80 TERCAPAI. Per jenis kulit (model P@3/base P@3/R@3/base R@3): normal 0.967/0.467/0.570/0.277;
  dry 0.917/0.639/0.646/0.471; oily 1.000/0.694/0.640/0.431; combination 1.000/0.472/0.604/0.272;
  sensitive 0.905/0.524/0.707/0.419. Output lengkap ditempel di `docs/PENGUJIAN.md` §3.
- **Error/temuan:** 8 profil (N07, D01, D04, D12, S02, S03, S07, S14) hanya punya 2 produk relevan sehingga
  precision@3 = 0.667; katalog dummy tidak punya produk `acne` untuk kulit `sensitive`.
- **Perbaikan:** Tidak melakukan tuning model/data terhadap data uji; temuan dilaporkan apa adanya di
  `docs/PENGUJIAN.md` dan `README.md`.
- **File:** `scripts/eval-recommender.ts`, `data/eval_profiles.json`.
- **Commit:** `f76a8ee feat(ai): mesin rekomendasi cosine similarity, 60 profil uji, dan skrip evaluasi`.

---

## 2026-12-24 — Tahap 3.9b (Uji E2E API + UI browser, perbaikan)

- **Prompt mahasiswa:** (lanjutan; "LANJUT sampai tahap pembuatan sistem").
- **Yang dikerjakan:**
  - Build produksi (`npm run build`, exit 0) lalu menjalankan `npm start` (port 3100, lalu 3000).
  - Uji E2E API dengan skrip Node `fetch` + cookie jar: halaman (9 URL → 200), auth & cookie HttpOnly,
    validasi 422, role 401/403, kuesioner 3 mode (`cosine`, `popular_fallback`, `no_candidate`), kepemilikan
    data (pemilik/admin/403/404/400), feedback upsert + aturan, CRUD produk admin (POST/PATCH/DELETE
    `deleted` vs `deactivated` lalu dipulihkan), dashboard, logout. Hasil lengkap di `docs/PENGUJIAN.md` §4.
  - Uji tampilan di browser in-app (viewport 800px): login isi otomatis → kuesioner 7 langkah → `/hasil/5`
    → rating 5 bintang → `/riwayat` → keluar → login admin → `/admin` (3 pengguna, 5 kuesioner, 2 rating,
    4.00/5) → `/admin/produk` (24 baris) → tambah "Produk Uji UI" (25 baris) → hapus (24 baris).
    Tangkapan layar disimpan di `docs/screenshots/` (01-landing, 02-hasil-rekomendasi, 03-dashboard-admin).
  - Menemukan navbar meluap di lebar ±800px (tautan terpotong) → padding tautan dibuat responsif
    (`px-2.5 sm:px-3`) dan teks "Hai, …" baru tampil mulai `lg:` di `src/components/Navbar.tsx`.
  - Reset database dengan `npm run db:init` agar state bersih (2 akun demo, 24 produk, 0 kuesioner).
- **Hasil/bukti:** seluruh 63 langkah uji sesuai harapan; setelah reset: `[ok] 24 produk dummy dimasukkan`,
  `GET /api/products` → 24 produk, `GET /api/auth/me` tanpa login → 401.
- **Error:** Server background port 3100 berhenti setelah rebuild → dijalankan ulang di port 3000;
  `npm run eval` dari PowerShell tanpa folder Node di PATH gagal `"node" is not recognized` → ulangi
  dengan `$env:Path` memuat folder Node portable (exit 0).
- **Perbaikan:** Perbaikan navbar; pembersihan file sementara (`scripts/_check*.ts`, `_check.mjs`).
- **File:** `src/components/Navbar.tsx`, `docs/PENGUJIAN.md`, `docs/screenshots/*`.

---

## 2026-12-24 — Tahap 3 (Dokumentasi & commit konfigurasi)

- **Prompt mahasiswa:** (lanjutan).
- **Yang dikerjakan:** Menulis `README.md` (deskripsi, fitur, teknologi, cara pasang/run dengan PostgreSQL lokal
  atau Neon, akun demo, hasil evaluasi nyata, alur halaman, langkah deploy, keamanan); menulis
  `docs/PENGUJIAN.md`; memperbarui `AGENTS.md` dan `docs/DESIGN.md` (driver `postgres`, seed di
  `scripts/init-db.mjs`, status Tahap 3, catatan lingkungan & keterbatasan); memperbarui status `docs/RENCANA.md`;
  commit file konfigurasi & screenshot.
- **Hasil/bukti:** dokumen di atas; `git log --oneline` memuat commit `chore:`/`docs:`.
- **Error:** tidak ada.
- **File:** `README.md`, `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`, `AGENTS.md`, `docs/DESIGN.md`, `docs/RENCANA.md`,
  `.env.example`, `.gitignore`, `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`,
  `eslint.config.mjs`, `public/`, `docs/screenshots/`.
- **Menunggu mahasiswa:** akun Neon + GitHub + Vercel untuk deploy (langkah 3.10) dan uji pengguna nyata (opsional).

---

## 2026-12-24 — Tahap 4–5 (Laporan, daftar screenshot, slide, pengukuran waktu)

- **Prompt mahasiswa:** "ok lanjut" (melanjutkan setelah Tahap 3 selesai).
- **Yang dikerjakan:**
  - Mengukur waktu respons nyata terhadap server build produksi: 5 permintaan `POST /api/assessments`
    (profil berbeda) + `GET /` + `GET /api/assessments/[id]` memakai `performance.now()`.
  - Menulis `docs/LAPORAN.md`: ringkasan eksekutif, analisis masalah & sumber, kebutuhan, rancangan
    arsitektur/data/AI, implementasi & keamanan, evaluasi (tabel hasil nyata), dampak & KPI
    (rumus + skenario berlabel ASUMSI), etika/keterbatasan, kesimpulan, lampiran commit & pustaka.
  - Menulis `docs/SCREENSHOT.md`: 3 screenshot yang sudah ada + daftar 10 screenshot inti yang perlu
    diambil, cara mengambil, dan checklist.
  - Menulis `docs/SLIDE.md`: kerangka 13 slide, skrip demo 7 menit, dan 20 tanya jawab.
  - Merevisi `docs/PRD.md` agar sesuai implementasi: status, “8 pertanyaan” → **7 pertanyaan**, dan
    Q1 sebagai filter wajib (bukan dimensi vektor). Menambahkan §2.1 waktu respons di `PENGUJIAN.md`.
  - Memperbarui status & struktur folder di `AGENTS.md`.
  - Mereset database dengan `npm run db:init` setelah pengukuran (state bersih: 2 akun demo, 24 produk).
- **Hasil/bukti:**
  - `POST /api/assessments`: min **16.9 ms**, rata-rata **31.2 ms**, maks **82.1 ms** (5 permintaan).
  - `GET /` **15.6 ms** (200); `GET /api/assessments/1` **25.8 ms** (200).
  - Dokumen `LAPORAN.md`, `SCREENSHOT.md`, `SLIDE.md` dibuat; angka evaluasi yang dipakai sama dengan
    output `npm run eval` (precision@3 0.956 vs 0.561; recall 0.638 vs 0.379; hard-filter 100%).
- **Error:** tidak ada.
- **Perbaikan:** PRD yang masih menyebut 8 pertanyaan dan pemetaan Q1 ke vektor diperbaiki agar tidak
  bertentangan dengan kode (`src/app/quiz/page.tsx`, `src/lib/recommender.ts`).
- **File:** `docs/LAPORAN.md`, `docs/SCREENSHOT.md`, `docs/SLIDE.md`, `docs/PENGUJIAN.md`, `docs/PRD.md`,
  `docs/AGENT_LOG.md`, `AGENTS.md`.
- **Commit:** `docs: tambah laporan, daftar screenshot, slide, dan hasil pengukuran waktu`.

---

## 2026-12-24 — Tahap 3.10 (Persiapan deploy; belum dijalankan)

- **Prompt mahasiswa:** "lanjut" (melanjutkan ke deploy).
- **Yang dikerjakan:**
  - Mengecek prasyarat: internet terjangkau (github.com 200, vercel.com 200, neon.tech 308),
    repo Git lokal di branch `main`, **belum ada remote**, dan **`gh` CLI tidak terpasang**.
  - Menulis `docs/DEPLOY.md`: langkah Neon (buat project, connection string, isi database lewat
    `init-db.mjs` dengan env sementara `.env.deploy.local`), GitHub (buat repo kosong, push, PAT
    karena MinGit tanpa Credential Manager), Vercel (import repo + 4 environment variable),
    10 langkah smoke test, troubleshooting, dan checklist.
  - Tidak ada kredensial yang diminta/ditulis; semua nilai rahasia diisi mahasiswa sendiri.
- **Hasil/bukti:** `docs/DEPLOY.md` dibuat. **Deploy belum dijalankan** karena memerlukan login akun
  Neon/GitHub/Vercel milik mahasiswa (tidak bisa dan tidak boleh dilakukan tanpa pemilik akun).
- **Error:** tidak ada.
- **Perbaikan:** —
- **File:** `docs/DEPLOY.md`, `docs/AGENT_LOG.md`.
- **Commit:** `docs: tambah panduan deploy Neon, GitHub, dan Vercel`.
- **Menunggu mahasiswa:** login/daftar akun lalu konfirmasi untuk menjalankan langkah deploy bersama.

---

## 2026-12-24 Tahap 3.8 (lanjutan) — Desain ulang tampilan agar lebih menarik

- **Prompt mahasiswa:** "buatkan desain yang lebih menarik".
- **Yang dikerjakan:**
  - Menyusun ulang sistem desain di `src/app/globals.css`: palet krem–emas yang lebih kaya, gradien
    halus pada tombol/aksen, bayangan kartu berlapis, kelas baru `.card-lift` (efek angkat),
    `.text-shine` (judul bergradien emas), `.glass`, `.rule-gold`, animasi `rise-in`/`drift`, dan
    aturan `prefers-reduced-motion`.
  - Navbar dibuat lengket dengan latar kaca (blur), logo berdering emas, dan status menu aktif yang
    lebih jelas; tombol keluar kini langsung mengubah status pengguna tanpa menunggu refresh.
  - Beranda ditulis ulang: hero baru ("Skincare yang benar-benar cocok. Bukan sekadar viral."),
    kartu pratinjau hasil berlapis dengan chip "Hard filter" dan "Cosine similarity", pita
    statistik (7 pertanyaan, 24 produk dummy, 3 rekomendasi, precision@3 0,956), bagian cara kerja
    bernomor, panel gelap "Mengapa SkinMatch", dan ajakan menutup halaman.
  - Halaman lain diselaraskan memakai komponen yang sama: login (aksen gradien + kartu akun demo),
    register (panel manfaat gelap), kuesioner (indikator langkah, bilah kemajuan gradien, tanda
    centang bulat), katalog, hasil, riwayat, dashboard admin (ikon statistik + bilah gradien), dan
    footer bergradien.
  - Tiga screenshot dokumentasi (`01-landing`, `02-hasil-rekomendasi`, `03-dashboard-admin`)
    diambil ulang dari build produksi terbaru (1200×861).
- **Hasil/bukti:**
  - `npm run lint` → exit 0; `npm run typecheck` → exit 0; `npm run build` → exit 0
    ("✓ Compiled successfully in 2.5s").
  - Diperiksa langsung di browser pada lebar 800 px (beranda, login, register, katalog, kuesioner,
    hasil, riwayat, dashboard, kelola produk): tidak ada elemen yang saling menimpa setelah
    perbaikan; judul panjang yang membuat kolom sempit dipersingkat dan grid diubah ke `lg`/`xl`.
  - Angka di beranda memakai data nyata: 24 produk, 7 pertanyaan, 3 rekomendasi, precision@3 0,956
    dari `npm run eval` (60 profil uji dummy) — bukan angka karangan.
- **Error:**
  - `next dev` menambahkan blok aturan otomatis (penanda `nextjs-agent-rules`) ke `AGENTS.md`.
  - Tiga masalah tata letak saat pemeriksaan: badge mengambang menutupi nama produk di kartu hero;
    judul "dipertanggungjawabkan" memaksa kolom grid menyempit; hero dua kolom terlalu sempit pada
    800 px.
- **Perbaikan:**
  - Blok tambahan `AGENTS.md` di-revert agar kontrak kerja tetap asli (tidak di-commit).
  - Badge dipindah menjadi chip di dalam kartu; judul diganti "Rekomendasi yang bisa diperiksa";
    hero dan panel gelap memakai dua kolom hanya pada layar lebar (`lg`), sehingga di tablet
    tampil satu kolom yang rapi.
- **File:** `src/app/globals.css`, `src/app/page.tsx`, `src/app/login/page.tsx`,
  `src/app/register/page.tsx`, `src/app/quiz/page.tsx`,
  `src/app/produk/page.tsx`, `src/app/hasil/[id]/page.tsx`, `src/app/riwayat/page.tsx`,
  `src/app/admin/page.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`,
  `src/components/ProductCard.tsx`, `docs/DESIGN.md` (§6.1), `README.md`,
  `docs/screenshots/*.png`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: perbarui desain antarmuka dan screenshot dokumentasi`.
- **Menunggu mahasiswa:** konfirmasi tampilan sudah sesuai, lalu lanjut deploy atau lengkapi
  screenshot sesuai `docs/SCREENSHOT.md`.

---

## 2026-12-24 Fitur tambahan — Admin tanpa kuesioner + editor teks kuesioner

- **Prompt mahasiswa:** "untuk admin hilangkan kuisonernya,dan admin bisa mengedit kuisioner".
  Dikonfirmasi lewat pilihan: (1) admin hanya mengubah teks & pilihan, jumlah 7 pertanyaan tetap;
  (2) admin diblokir total dari mengisi kuesioner.
- **Yang dikerjakan:**
  - Tabel baru `quiz_questions` (`key`, `step`, `title`, `help`, `options` JSONB, `updated_at`)
    di `db/schema.sql`, diisi 7 pertanyaan awal oleh `scripts/init-db.mjs` dari
    `data/quiz-questions.json`.
  - `src/lib/quiz-config.ts`: tipe `QuizQuestion`, teks bawaan, helper label, dan pengurutan
    langkah; `src/lib/useQuizQuestions.ts`: hook pengambilan teks terbaru.
  - API baru: `GET /api/quiz-questions` (publik) serta `GET|PUT /api/admin/quiz-questions`
    (admin). Validasi `validateQuizQuestionsUpdate` menolak perubahan jumlah pertanyaan/pilihan
    dan perubahan **nilai** pilihan (422), karena nilai itu dipakai AI.
  - Halaman `/quiz` menampilkan pertanyaan dari database, dan menolak admin dengan halaman
    penjelasan. `POST /api/assessments` juga membalas **403** untuk admin.
  - Menu **Kuesioner** dan **Riwayat** disembunyikan untuk admin; menu baru
    **Kelola Kuesioner** ditambahkan. Login admin diarahkan ke `/admin`, bukan `/quiz`.
  - Halaman baru `/admin/kuesioner`: ubah judul, penjelasan, label, dan petunjuk pilihan;
    tombol simpan, pesan sukses/gagal, dan tombol "Muat teks bawaan".
  - Halaman hasil dan riwayat memakai label terbaru dari admin (dengan cadangan label standar).
  - `docs/DESIGN.md` (ERD, tabel, kontrak API, pembatasan halaman), `README.md`,
    `docs/LAPORAN.md`, `docs/DEPLOY.md`, `docs/SCREENSHOT.md` diperbarui.
- **Hasil / bukti (nyata):**
  - `npm run db:init` → `[ok] 16 perintah SQL`, `7 pertanyaan kuesioner dimasukkan`,
    verifikasi `produk : 24, pengguna : 2, pertanyaan kuesioner : 7`; tabel:
    `assessments, feedback, products, quiz_questions, recommendations, users`.
  - `npm run lint` exit 0; `npm run typecheck` exit 0; `npm run build` exit 0
    ("✓ Compiled successfully in 4.3s").
  - `GET /api/quiz-questions` → 7 pertanyaan. `PUT /api/admin/quiz-questions` (admin) → 200,
    judul publik langsung berubah; dikembalikan → 200.
  - Ubah `value` pilihan → **422** `"Nilai pilihan tidak boleh diubah karena dipakai untuk
    menghitung rekomendasi."`.
  - Admin `POST /api/assessments` → **403**; pengguna biasa → **201** (`assessment_id:1`,
    `mode:"cosine"`).
  - Browser: navbar admin berisi `Katalog Dashboard Kelola Produk Kelola Kuesioner Keluar`
    (tanpa Kuesioner/Riwayat); `/quiz` menampilkan "Admin tidak mengisi kuesioner";
    `/admin/kuesioner` menampilkan 7 kartu; edit lewat UI tersimpan dan label berubah di
    halaman `/quiz` pengguna, lalu dikembalikan.
  - Setelah uji, data uji dibersihkan: `assessments=0 quiz_questions=7`.
- **Error:** percobaan login lewat `curl.exe` pertama gagal `"Format data tidak valid."` karena
  kutip JSON di PowerShell; bukan bug aplikasi.
- **Perbaikan:** body JSON dikirim dari file (`--data-binary "@file"`), lalu semua uji lulus.
- **Catatan jujur:** `npm run db:init` menghapus lalu membuat ulang tabel, jadi data uji lama
  hilang (memang data dummy). Yang bisa diedit admin hanya teks; nilai pilihan dan perhitungan AI
  tidak berubah.
- **File:** `db/schema.sql`, `data/quiz-questions.json`, `scripts/init-db.mjs`,
  `src/lib/quiz-config.ts`, `src/lib/useQuizQuestions.ts`, `src/lib/validation.ts`,
  `src/app/api/quiz-questions/route.ts`, `src/app/api/admin/quiz-questions/route.ts`,
  `src/app/api/assessments/route.ts`, `src/app/quiz/page.tsx`,
  `src/app/admin/kuesioner/page.tsx`, `src/app/admin/page.tsx`, `src/app/login/page.tsx`,
  `src/app/hasil/[id]/page.tsx`, `src/app/riwayat/page.tsx`, `src/components/Navbar.tsx`,
  `docs/screenshots/03-dashboard-admin.png`, `docs/screenshots/15-admin-kuesioner.png`,
  `docs/DESIGN.md`, `docs/LAPORAN.md`, `docs/DEPLOY.md`, `docs/SCREENSHOT.md`, `README.md`,
  `docs/AGENT_LOG.md`.
- **Commit:** `feat: pisahkan kuesioner admin dan tambah editor teks kuesioner`.
- **Menunggu mahasiswa:** cek halaman `/admin/kuesioner` dan `/quiz`; lalu lanjut ke deploy.

---

## 2026-12-24 Redesign — Emina × SkinMatch (katalog & rekomendasi baru)

- **Prompt mahasiswa:** "masukkan gambar ini, saya SETUJU tetapi jangan sama persis dengan
  loreal sebelumnya" — setuju membangun ulang aplikasi menjadi situs Emina "SkinMatch" dengan
  desain pink playful, katalog produk Emina asli, kuesioner dinamis, dan admin panel baru.
- **Yang dikerjakan:**
  - Rebrand total UI: palet `#FFF8F5 / #F8DCE6 / #E97B9D / #DCD3F2 / #342C35`, heading Poppins,
    body Inter, radius 12–16px, ikon Lucide, komponen reusable (`Navbar`, `Footer`,
    `ProductCard`, `Alert`, `EmptyState`, `AdminProductForm`).
  - Katalog baru di `/` (hero "Kenali kulitmu. Temukan skincare-mu.", pencarian, filter kategori
    & jenis kulit, grid responsif); halaman detail `/produk/[id]`.
  - Kuesioner dinamis 4 langkah (`/kuesioner`) dengan progress bar, validasi, dan data pertanyaan
    dari database; hasil `/hasil/[id]` + riwayat `/riwayat`.
  - Admin: sidebar vertikal (desktop), dashboard (statistik dari DB, grafik aktivitas 7 hari,
    top produk, aktivitas terbaru), katalog, kelola produk (CRUD + unggah gambar), kelola
    kuesioner (CRUD pertanyaan/pilihan, urutan, bobot).
  - Domain baru: `data/products.json` (12 produk Emina), `data/quiz-questions.json` (4 pertanyaan),
    `db/schema.sql` (+ `result_mode`), `src/lib/recommender.ts` (rule-based deterministik),
    `quiz-config.ts`, `labels.ts`, `validation.ts`, `useQuizQuestions.ts`.
  - Fitur rating/feedback dihapus dari UI & API (tabel `feedback` dipertahankan di schema).
  - Foto produk: 8 packshot resmi Emina diunduh ke `public/products/`.
- **Hasil / bukti (nyata):**
  - `npm run db:init` → 12 produk, 2 akun demo, 4 pertanyaan, 3 assessment contoh.
  - `npm run lint` exit 0; `npm run typecheck` exit 0; `npm run build` exit 0
    ("✓ Compiled successfully in 4.5s", 18 route).
  - API: `GET /api/products` → 12; `GET /api/quiz-questions` → 4; login admin & user → 200;
    `POST /api/assessments` → 201 `mode=rule_match`, 3 item; `GET /api/assessments/4` →
    `isOwner=true`; tanpa sesi → 401; user biasa ke admin → 403; jawaban tidak lengkap → 422.
  - CRUD produk: POST 201 → PATCH 200 → DELETE `mode=deleted`. CRUD kuesioner: POST 201 →
    PATCH 200 → PUT urutan berubah → DELETE 200 → urutan dipulihkan 1..4.
  - Dashboard: `products=12 users=2 assessments=5 recommendations=15 top=5`.
  - Upload: `POST /api/admin/upload` → `/api/uploads/upload-<uuid>.png` → GET 200 `image/png`;
    produk uji dengan gambar unggahan tampil di katalog (naturalWidth 147). Data uji dihapus.
  - Browser (800px): katalog 12 kartu, kuesioner 4 langkah → `/hasil/5`, riwayat, dashboard,
    kelola produk (12 baris), kelola kuesioner (4 baris); `scrollWidth === clientWidth` di semua
    halaman yang diperiksa.
  - `npm run eval` → precision@3 0,922 vs baseline 0,490; recall@3 0,680; hard-filter 100%;
    deterministik.
- **Error & perbaikan:**
  1. Gambar produk berlatarbelakang putih terlihat sebagai kotak di atas kartu pink → ditambahkan
     `mix-blend-multiply` pada semua `object-contain` foto produk.
  2. Class komponen di `globals.css` menimpa utility Tailwind (`md:hidden` tidak jalan, tombol
     menu muncul di desktop) → seluruh blok komponen dibungkus `@layer components`.
  3. `next start` mengembalikan 404 untuk file upload baru karena isi `public/` di-snapshot saat
     server menyala → ditambahkan route `GET /api/uploads/[file]` yang membaca dari disk, dan
     URL unggahan diubah ke `/api/uploads/...`.
  4. `next dev` memblokir HMR dari `127.0.0.1` ("Blocked cross-origin request") sehingga halaman
     tampak berkedip skeleton → ditambahkan `allowedDevOrigins: ["127.0.0.1"]` di `next.config.ts`.
  5. Variabel PowerShell `$pid` read-only saat menguji API → diganti `$newId` (bukan bug aplikasi).
  6. Latar putih/abu pada packshot terlihat sebagai kotak di atas kartu pink → latar gambar
     dirapikan (piksel putih disamakan ke `#FFFFFF` dan pelat abu diisi putih lewat flood fill
     dari tepi, tanpa menyentuh badan produk), sehingga `mix-blend-multiply` menyatu sempurna.
- **Catatan jujur:**
  - `docs/DESIGN.md`, `docs/LAPORAN.md`, `docs/SCREENSHOT.md`, `docs/DEPLOY.md`, `docs/SLIDE.md`
    masih menggambarkan versi L'Oréal (cosine, 24 produk, 7 pertanyaan, rating) dan **belum
    diperbarui** pada tahap ini; sumber kebenaran terbaru ada di `README.md`,
    `docs/PENGUJIAN.md`, dan entri ini.
  - Folder proyek masih bernama `loreal-skinmatch/` (nama folder lama) agar konfigurasi dan
    riwayat tidak rusak.
- **File:** `src/app/globals.css`, `src/app/layout.tsx`, `src/app/(site)/**`,
  `src/app/admin/**`, `src/app/api/**`, `src/components/*`, `src/lib/*`, `data/*.json`,
  `db/schema.sql`, `scripts/init-db.mjs`, `scripts/eval-recommender.ts`,
  `public/products/*.png`, `next.config.ts`, `README.md`, `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`.
- **Commit:** belum dibuat (perlu `git` portable di `%TEMP%\opencode\tools\git\cmd`).
- **Menunggu mahasiswa:** cek tampilan & alur, lalu konfirmasi untuk commit dan (nanti) deploy.

---

## 2026-12-24 Halaman masuk — layout split-screen baru

- **Prompt mahasiswa:** "buatkan login untuk mengisi login, jika bisa rubah layout agar tidak sama
  dengan yang lama saya ingin yang baru lebih menarik".
- **Yang dikerjakan:**
  - `/login` ditulis ulang: layout **split-screen** (panel cerita merek + panel formulir),
    bukan lagi dua kartu sejajar seperti versi sebelumnya.
  - Panel kiri: label Emina × SkinMatch, judul "Kulitmu unik. Rekomendasinya juga.", kolase dua
    packshot produk, chip "92% cocok", tiga poin manfaat, dan catatan disclaimer; tersembunyi di
    ponsel agar form tetap fokus.
  - Panel kanan: kartu putih dengan input berikon (Mail/Lock), tombol tampilkan-sembunyikan
    password, validasi per kolom (email kosong/format salah, password kosong), tombol gradasi
    dengan spinner, dua tombol akun demo yang langsung mengisi form, dan tautan daftar.
  - Kelas baru di `globals.css`: `.auth-canvas`, `.auth-stage`, `.auth-card`, `.auth-demo`,
    `.btn-luxe` (semua di dalam `@layer components`).
- **Hasil / bukti (nyata):**
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0
    ("✓ Compiled successfully in 3.5s").
  - Browser (800px): `/login` 200, `scrollWidth == clientWidth` (785), dua input (`email`,
    `password`), validasi muncul saat submit kosong ("Email wajib diisi." / "Password wajib
    diisi."), tombol mata mengubah tipe input `password` ↔ `text`.
  - Klik akun demo "Pengguna" → email & password terisi → submit → diarahkan ke `/kuesioner`
    (h1 "Kenali kebutuhan kulitmu").
  - Layout split-screen juga diperiksa dengan build pratinjau (breakpoint diturunkan sementara ke
    `md` agar terlihat pada 800px), lalu breakpoint dikembalikan ke `lg` dan build ulang.
- **Error:** percobaan pertama skrip uji browser gagal karena tombol submit belum ditemukan pada
  saat itu (bukan bug aplikasi); uji diulang dengan selector yang lebih aman dan lulus.
- **Perbaikan:** teks petunjuk pada kartu akun demo dipersingkat ("Isi kuesioner", "Kelola
  katalog") agar tidak terpotong; chip "92% cocok" dibuat `whitespace-nowrap`.
- **File:** `src/app/(site)/login/page.tsx`, `src/app/globals.css`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: desain ulang halaman masuk dengan layout split-screen`.
- **Menunggu mahasiswa:** cek `/login`; bila setuju, halaman `/register` bisa disamakan
  (ketik LANJUT).

---

## 2026-12-24 Halaman daftar — disamakan dengan layout masuk

- **Prompt mahasiswa:** "lanjutkan" (melanjutkan permintaan sebelumnya: samakan `/register`
  dengan gaya split-screen baru).
- **Yang dikerjakan:**
  - `/register` ditulis ulang memakai pola visual yang sama dengan `/login`, tetapi urutannya
    **dibalik**: formulir di kiri, panel cerita di kanan, agar kedua halaman terasa satu keluarga
    tanpa terlihat identik.
  - Panel cerita berisi label Emina × SkinMatch, judul "Empat langkah. Tiga produk yang pas.",
    daftar langkah bernomor (kenali kulit → lihat hasil → simpan riwayat), kartu tiga avatar
    packshot produk, dan disclaimer.
  - Form: Nama lengkap, Email, Password dengan ikon; toggle tampilkan/sembunyikan password;
    indikator kekuatan password 3 bar (Minimal 8 karakter / Cukup kuat / Kuat / Sangat kuat);
    validasi per kolom dengan fokus otomatis ke kolom bermasalah; tombol gradasi + spinner.
  - Memakai ulang kelas yang sudah ada (`.auth-canvas`, `.auth-stage`, `.auth-card`,
    `.btn-luxe`) sehingga tidak menambah CSS baru.
  - Tiga langkah di panel cerita dibungkus kartu putih transparan (`bg-white/60` + border putih)
    agar tidak menyisakan ruang kosong besar di tengah panel pada layar lebar.
- **Hasil / bukti (nyata):**
  - `npm run typecheck` exit 0, `npm run lint` exit 0, `npm run build` exit 0
    ("✓ Compiled successfully in 4.8s").
  - Browser (800px): `/register` 200, `scrollWidth == clientWidth` (785).
  - Submit kosong → "Nama minimal 2 karakter." / "Email wajib diisi." /
    "Password minimal 8 karakter.".
  - Indikator kekuatan berubah sesuai input: `abc` → "Minimal 8 karakter",
    `RahasiaKuat123!` → "Sangat kuat"; toggle mengubah tipe input `password` → `text`.
  - Pendaftaran akun baru nyata (`uji993536@skinmatch.demo`) → redirect ke `/kuesioner`
    (h1 "Kenali kebutuhan kulitmu"), navbar menampilkan "Uji Daftar" + "Keluar", `/riwayat`
    menampilkan empty state.
  - Akun uji dihapus lagi dari database agar data demo tetap 2 pengguna / 5 kuesioner.
- **Error:** tidak ada error aplikasi.
- **File:** `src/app/(site)/register/page.tsx`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: samakan halaman daftar dengan layout split-screen`.
- **Menunggu mahasiswa:** cek `/register`; berikutnya dokumen lama (DESIGN/LAPORAN/SCREENSHOT/
  DEPLOY/SLIDE) masih versi L'Oréal dan perlu diperbarui bila diminta (ketik LANJUT).


## 2026-12-24 Katalog - tambah 12 produk resmi Emina

- **Prompt mahasiswa:** "Lanjut, https://www.eminacosmetics.com/id tambahkan produk emina dari
  link yang sudah saya berikan".
- **Yang dikerjakan:**
  - Mengambil data dari situs resmi Emina (halaman daftar + halaman detail produk): nama, harga,
    deskripsi, manfaat, dan packshot resmi `cover_w506_h506`. Kategori yang berhasil dikonfirmasi:
    face wash, micellar water/make-up remover, moisturizer, dan tabir surya SPF 35/50.
  - Menambah 12 produk baru (id 13-24) ke `data/products.json` dengan tag `skin_types`,
    `concerns`, `needs`, `texture` yang konsisten dengan taksonomi yang sudah ada. Katalog kini
    24 produk.
  - Mengunduh 12 packshot resmi ke `public/products/` lalu menyeragamkan latar terang menjadi
    putih murni agar menyatu dengan kartu katalog (tanpa `mix-blend-multiply`).
  - Mengubah area gambar produk dari `bg-pink-soft` menjadi `bg-white` di kartu katalog, detail
    produk, riwayat, admin katalog, dan form produk.
  - Menambah `scripts/sync-products.mjs` + `npm run db:products` untuk upsert produk dari
    `data/products.json` **tanpa menghapus** pengguna, kuesioner, dan riwayat rekomendasi.
  - Memperbarui `README.md` dan `docs/PENGUJIAN.md` (jumlah produk 24 dan hasil evaluasi terbaru).
- **Hasil / bukti (nyata):**
  - `npm run db:products` -> `[ok] produk disinkronkan: 12 baru, 12 diperbarui, total 24.`
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0
    ("Compiled successfully in 5.4s").
  - `GET /api/products` -> 24 produk.
  - Browser: katalog menampilkan 24 kartu, 0 gambar rusak, `scrollWidth == clientWidth` (785);
    detail `/produk/20` (Sun Battle SPF 50 Barrier Hydraburst) tampil normal.
  - `npm run eval`: precision@3 **0.967** vs baseline **0.400**; recall@3 0.445; hard-filter
    pass 100%; 20/20 profil dinilai; deterministik YA.
- **Error:** endpoint AJAX untuk kategori toner/serum/masker mengembalikan HTML kosong, sehingga
  produk kategori tersebut belum ditambahkan (tidak dikarang datanya).
- **Perbaikan:** fokus pada kategori yang datanya terkonfirmasi resmi; latar packshot disehatkan
  dengan ambang kecerahan agar tidak meninggalkan kotak abu-abu di kartu putih.
- **File:** `data/products.json`, `public/products/*.png`, `scripts/sync-products.mjs`,
  `package.json`, `README.md`, `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`, komponen kartu/detail.
- **Commit:** `feat: tambah 12 produk resmi Emina dan sinkronisasi katalog`.

---

## 2026-12-25 Dokumentasi — semua dokumen diselaraskan ke versi Emina

- **Prompt mahasiswa:** "Perbarui semua dokumen ke versi Emina" (pilihan: perbarui seluruh
  dokumen lama, bukan hanya README/PENGUJIAN).
- **Yang dikerjakan:**
  - Menulis ulang `docs/LAPORAN.md`, `docs/DESIGN.md`, `docs/PRD.md`, `docs/SLIDE.md`,
    `docs/SCREENSHOT.md`, `docs/DEPLOY.md`, dan `docs/RENCANA.md` agar sesuai implementasi Emina:
    24 produk resmi, 4 pertanyaan, aturan berbobot (bukan cosine), tanpa rating, evaluasi 20
    profil (precision@3 0.967 vs baseline 0.400).
  - Memperbarui kontrak `AGENTS.md`: nama proyek, status, tech stack AI, struktur folder, aturan
    data (produk resmi + atribut kurasi), perintah `db:products`, dan milestone 3.6 (riwayat,
    bukan rating).
  - Merapikan sisa klaim lama di `README.md` (eval_profiles lama) dan `docs/PENGUJIAN.md`
    (label data dummy vs produk resmi), serta KPI kepuasan di laporan (survei, bukan rating).
  - Mengambil ulang 12 screenshot dokumentasi (Chrome headless + CDP, 1280×900) dan menghapus 3
    screenshot desain lama yang sudah tidak relevan (`02-hasil-rekomendasi.png`,
    `03-dashboard-admin.png`, `15-admin-kuesioner.png`).
  - Memperbaiki badge peringkat di `/hasil/[id]`: dipindah ke kanan atas karena sebelumnya
    menutupi chip kategori di kiri atas kartu produk.
- **Hasil / bukti (nyata):**
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0
    ("Compiled successfully in 4.3s", 28 route aplikasi).
  - Screenshot ulang: 12 file `[ok]`; pemeriksaan visual `05-hasil.png` menunjukkan badge
    peringkat tidak lagi menutupi chip kategori.
  - Penyisiran teks lama (`L'Oréal`, `Garnier`, `cosine`, `7 pertanyaan`, `60 profil`,
    `0.956`) tidak lagi ditemukan di dokumen aktif; yang tersisa hanya catatan historis di
    `docs/AGENT_LOG.md`.
- **Error:** `npm` via `npm.ps1` diblokir ExecutionPolicy; screenshot pertama gagal menemukan
  marker "Hasil rekomendasi" karena CSS mengubah teks menjadi huruf kapital.
- **Perbaikan:** memakai `npm.cmd`; marker screenshot diganti "Rekomendasi untukmu"; server
  produksi dijalankan ulang di port 3100 setelah build.
- **File:** `AGENTS.md`, `README.md`, `docs/LAPORAN.md`, `docs/DESIGN.md`, `docs/PRD.md`,
  `docs/SLIDE.md`, `docs/SCREENSHOT.md`, `docs/DEPLOY.md`, `docs/RENCANA.md`,
  `docs/PENGUJIAN.md`, `docs/screenshots/*`, `src/app/(site)/hasil/[id]/page.tsx`.
- **Commit:** `docs: selaraskan seluruh dokumen dengan implementasi Emina`.
- **Menunggu mahasiswa:** tinjau dokumen; langkah berikutnya deploy (butuh akun Neon/GitHub/
  Vercel) dan latihan presentasi.

---

## 2026-12-25 Pengembangan lanjutan — Tahap 0–1: backup, sensitivitas, aturan rekomendasi

- **Prompt mahasiswa:** "Lanjut" setelah rencana 7 tahap disetujui (sensitivitas jadi pertanyaan
  ke-5, rutinitas boleh menambah produk pelengkap, aturan admin berupa bonus prioritas).
- **Yang dikerjakan:**
  - Backup database ke `backups/` (JSON seluruh tabel) sebelum perubahan; folder `backups/`
    masuk `.gitignore` karena memuat data pengguna.
  - Menambahkan pertanyaan **sensitivitas** (Rendah/Sedang/Tinggi) sebagai langkah 4; tekstur
    bergeser ke langkah 5. Data lama tetap berjalan karena `deriveProfile` memakai jawaban
    eksplisit bila ada, atau menurunkan dari jenis kulit bila belum ada.
  - Menambah dimensi `sensitivity` pada `quiz-config`, bobot rekomendasi, dan label.
  - Membuat tabel `recommendation_rules` + `recommendation_rule_products` (relasi banyak produk).
  - Membuat skrip migrasi aman `scripts/migrate-features.mjs` (`npm run db:migrate`), idempotent,
    yang tidak menghapus pengguna/kuesioner/riwayat.
  - Menambah 4 contoh aturan (jerawat, kulit berminyak, kulit sensitif, tekstur gel) di
    `data/recommendation-rules.json`, dipakai seed `db:init` dan evaluasi.
  - Mengintegrasikan bonus aturan ke `recommender.ts` (maksimal 2 alasan aturan per produk,
    total bonus dibatasi 6) dan memuat aturan aktif di API submit kuesioner.
  - Membuat API admin `GET/POST /api/admin/rules` dan `PATCH/DELETE /api/admin/rules/[id]`
    dengan validasi 422, cek produk, dan proteksi admin (401/403).
- **Hasil / bukti (nyata):**
  - Backup: `users 3, products 24, quiz_questions 4, assessments 6, recommendations 18`.
  - `npm run db:migrate`: sebelum `3/24/4/6/18` → sesudah `3/24/5/6/18`; data lama utuh **YA**.
    Dijalankan dua kali: percobaan kedua melewati seed aturan (tidak menimpa).
  - Uji API: admin melihat 4 aturan; buat → ubah → hapus aturan uji berhasil; tanpa login 401;
    user biasa 403.
  - Submit kuesioner 5 jawaban (oily, acne+oiliness, acne_care, high, gel) menghasilkan 3 produk
    dengan alasan dari aturan + atribut produk, tersimpan sebagai assessment id 7.
  - `npm run eval`: precision@3 **0.967**, recall@3 **0.445**, baseline **0.400/0.174**,
    hard-filter 100%, deterministik; 4 aturan bonus ikut dihitung.
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0 (29 route aplikasi + `_not-found`).
- **Error:** perintah `node -e` dengan tag template SQL rusak karena backtick dimakan PowerShell.
- **Perbaikan:** memakai file skrip sementara (`tmp-update-rule.mjs`) lalu menghapusnya.
- **File:** `db/schema.sql`, `data/quiz-questions.json`, `data/recommendation-rules.json`,
  `scripts/migrate-features.mjs`, `scripts/init-db.mjs`, `scripts/eval-recommender.ts`,
  `src/lib/quiz-config.ts`, `src/lib/types.ts`, `src/lib/validation.ts`,
  `src/lib/recommender.ts`, `src/lib/rules.ts`, `src/app/api/admin/rules/route.ts`,
  `src/app/api/admin/rules/[id]/route.ts`, `src/app/api/assessments/route.ts`,
  `package.json`, `.gitignore`
- **Commit:** `feat: tambah pertanyaan sensitivitas dan aturan rekomendasi admin`
- **Menunggu mahasiswa:** periksa Tahap 1; ketik "LANJUT" untuk Tahap 2 (kartu hasil + alasan).

---

## 2026-12-25 Pengembangan lanjutan — Tahap 2: kartu hasil rekomendasi & alasan

- **Prompt mahasiswa:** "Lanjut" (melanjutkan rencana 7 tahap).
- **Yang dikerjakan:**
  - Membuat komponen khusus `RecommendationCard` untuk halaman hasil, berisi: foto produk,
    nama, kategori, manfaat (maks. 3), seluruh jenis kulit yang sesuai, alasan rekomendasi
    (maks. 4), persentase kecocokan, dan tombol "Lihat detail produk".
  - Alasan rekomendasi digabung dari aturan admin (maks. 2) dan atribut produk, memakai kalimat
    sederhana tanpa klaim medis.
  - Menambahkan chip **sensitivitas** pada ringkasan profil dan memperbarui teks penjelasan hasil.
  - Menjaga badge peringkat tetap di kanan atas gambar agar tidak menutupi chip kategori.
- **Hasil / bukti (nyata):**
  - Submit kuesioner (oily, jerawat+minyak, acne_care, sensitivitas tinggi, gel) → assessment #8
    dengan 3 produk; alasan tiap produk berisi aturan + atribut, contoh:
    "Dipilih karena kamu memilih jerawat...", "Cocok untuk kulit berminyak",
    "Cocok untuk kulit dengan jerawat".
  - Pemeriksaan browser: 3 kartu tampil, tidak ada error console, warna latar `#FFF8F5`,
    foto produk tampil, tombol detail ada.
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0.
- **Error:** screenshot `fullPage` dari browser desktop mengulang potongan halaman (artefak
  penangkapan), bukan error aplikasi.
- **Perbaikan:** verifikasi memakai screenshot viewport setelah scroll; isi kartu terlihat benar.
- **File:** `src/components/RecommendationCard.tsx`,
  `src/app/(site)/hasil/[id]/page.tsx`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: kartu hasil rekomendasi dengan alasan dan manfaat produk`
- **Menunggu mahasiswa:** periksa Tahap 2; ketik "LANJUT" untuk Tahap 3 (panduan pagi & malam).

---

## 2026-12-25 Pengembangan lanjutan — Tahap 3: panduan rutinitas pagi & malam

- **Prompt mahasiswa:** "Lanjut".
- **Yang dikerjakan:**
  - Membuat `src/lib/routine.ts`: menyusun urutan pagi (pembersih → toner → serum →
    pelembap → tabir surya) dan malam (pembersih → toner → serum → treatment → pelembap),
    hanya untuk kategori yang benar-benar ada di database.
  - Produk hasil kuesioner dipakai lebih dulu. Bila kategori belum ada di hasil, sistem
    memilih **produk pelengkap** dari katalog yang paling sesuai dan tetap lolos filter jenis
    kulit, lalu memberi label "Pelengkap rutinitas".
  - Menambahkan `routine` pada respons `GET /api/assessments/[id]` (dihitung saat dibuka,
    tidak mengubah data riwayat).
  - Membuat komponen `RoutineGuide` bergaya dua kartu (pagi pink, malam lavender) berisi
    nomor langkah, foto, nama produk, kategori, dan petunjuk singkat.
  - Merapikan catatan footer: nama/harga/foto dari situs resmi Emina, atribut katalog adalah
    data kurasi prototipe.
- **Hasil / bukti (nyata):**
  - Assessment #8 (oily, jerawat, acne_care, sensitivitas tinggi, gel):
    pagi = [pembersih rekomendasi, pelembap rekomendasi, tabir surya pelengkap
    `Emina Sun Battle SPF 50 Cica Acne Fighter`]; malam = [pembersih, pelembap].
  - Pemeriksaan browser: dua kartu rutinitas tampil, tidak ada error console, label
    "Pelengkap rutinitas" muncul pada tabir surya.
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0.
- **Error:** tidak ada.
- **Perbaikan:** urutan malam dirapikan agar treatment berada sebelum pelembap.
- **File:** `src/lib/routine.ts`, `src/lib/types.ts`,
  `src/app/api/assessments/[id]/route.ts`, `src/components/RoutineGuide.tsx`,
  `src/app/(site)/hasil/[id]/page.tsx`, `src/components/Footer.tsx`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: panduan rutinitas skincare pagi dan malam`
- **Menunggu mahasiswa:** periksa Tahap 3; ketik "LANJUT" untuk Tahap 4 (riwayat).

---

## 2026-12-25 Pengembangan lanjutan — Tahap 4: halaman riwayat

- **Prompt mahasiswa:** "Lanjut".
- **Yang dikerjakan:**
  - Merombak kartu riwayat agar menampilkan: tanggal pengisian, jenis kulit, sensitivitas,
    kebutuhan skincare, seluruh permasalahan kulit, jumlah produk yang direkomendasikan,
    produk utama, dan tombol **Lihat Hasil** (selalu terlihat, termasuk di layar kecil).
  - Empty state memakai pesan yang diminta: "Kamu belum memiliki riwayat rekomendasi.
    Yuk, kenali kebutuhan kulitmu terlebih dahulu!" dengan tombol **Mulai Kuesioner**.
  - Urutan tetap dari yang terbaru (API: `created_at DESC, id DESC`).
  - Memastikan riwayat hanya milik pengguna yang login.
- **Hasil / bukti (nyata):**
  - Akun demo: 7 kartu riwayat tampil; tanggal, chip kulit/sensitivitas, kebutuhan,
    permasalahan, jumlah produk, dan tombol Lihat Hasil terlihat.
  - Akun uji baru tanpa riwayat: empty state tampil dengan pesan & tombol yang diminta;
    `GET /api/assessments` = 0; membuka assessment milik akun lain = **403**.
  - Akun uji dihapus kembali; jumlah pengguna kembali 3 dan data asli tidak berubah.
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0.
- **Error:** tidak ada.
- **Perbaikan:** tombol "Lihat Hasil" yang sebelumnya tersembunyi di mobile kini selalu tampil
  di baris bawah kartu.
- **File:** `src/app/(site)/riwayat/page.tsx`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: perbarui halaman riwayat dengan detail profil dan empty state`
- **Menunggu mahasiswa:** periksa Tahap 4; ketik "LANJUT" untuk Tahap 5 (perbandingan hasil).

---

## 2026-12-25 Pengembangan lanjutan — Tahap 5: perbandingan dua hasil kuesioner

- **Prompt mahasiswa:** "Lanjut".
- **Yang dikerjakan:**
  - Menambahkan panel **Bandingkan hasil** di halaman riwayat: pilih dua riwayat lewat dropdown,
    lalu tampil berdampingan.
  - Informasi yang dibandingkan: tanggal, jenis kulit, sensitivitas, kebutuhan skincare,
    permasalahan kulit, dan daftar produk yang direkomendasikan (dengan foto & peringkat).
  - Data diambil dari `GET /api/assessments/[id]` untuk kedua hasil, jadi tetap memakai data
    database dan hanya bisa diakses pemiliknya.
  - Validasi: dua hasil wajib berbeda; pesan error ditampilkan bila sama.
  - Catatan netral: sistem tidak menilai kondisi kulit membaik/memburuk.
  - Memperbaiki label fallback (`labelForValue`) agar nilai lama seperti `dark_spots`,
    `redness`, dan `soothing` tetap tampil sebagai label Indonesia.
- **Hasil / bukti (nyata):**
  - Akun demo: panel terbuka, dropdown berisi 7 riwayat, perbandingan #3 (sensitif) vs #8
    (berminyak) menampilkan perbedaan jenis kulit, kebutuhan, permasalahan, dan produk.
  - Catatan "Sistem tidak menilai kondisi kulit membaik atau memburuk" tampil.
  - `fetch("/api/auth/me")` pada sesi aktif = **200**; error 401 di console berasal dari sesi
    akun uji yang sudah dihapus (bukan kesalahan fitur).
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0.
- **Error:** tool `browser.select` memakai parameter `values` (array), bukan `value`.
- **Perbaikan:** pemanggilan disesuaikan; label mentah diganti label Indonesia.
- **File:** `src/components/ComparePanel.tsx`, `src/app/(site)/riwayat/page.tsx`,
  `src/lib/quiz-config.ts`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: bandingkan dua hasil kuesioner di halaman riwayat`
- **Menunggu mahasiswa:** periksa Tahap 5; ketik "LANJUT" untuk Tahap 6 (kelola aturan admin).

---

## 2026-12-25 Pengembangan lanjutan — Tahap 6: kelola aturan rekomendasi oleh admin

- **Prompt mahasiswa:** "Lanjut".
- **Yang dikerjakan:**
  - Menambahkan halaman admin baru `/admin/aturan` ("Aturan prioritas produk") dengan menu
    **Aturan Rekomendasi** di sidebar/menu admin dan tautan dari halaman Kelola Kuesioner.
  - Admin dapat **melihat, menambah, mengubah, dan menghapus** aturan. Form berisi nama aturan,
    pemicu jawaban (jenis kulit/keluhan/kebutuhan/sensitivitas/tekstur), nilai jawaban, bonus
    skor 0–5, alasan untuk pengguna, status aktif, dan pemilihan produk terkait.
  - Pemilih produk memakai `RuleProductPicker`: pencarian nama/kategori, centang produk,
    "Pilih semua" hasil pencarian, "Kosongkan", serta jumlah produk terpilih.
  - Kartu aturan menampilkan label Indonesia (bukan kode database), bonus, alasan, status, dan
    daftar produk terkait yang bisa dibuka. Produk terkait memakai foto dari katalog.
  - Menambahkan penjelasan sederhana untuk non-programmer: aturan hanya menambah skor, tidak
    bisa melewati filter jenis kulit, dan total bonus dibatasi 6 poin.
  - Semua aksi memakai API yang sudah ada (`GET/POST /api/admin/rules`,
    `PATCH/DELETE /api/admin/rules/[id]`), jadi data benar-benar tersimpan di database.
- **Hasil / bukti (nyata):**
  - API: daftar awal 4 aturan → buat aturan uji (id 6, produk 1,2) → ubah bonus menjadi 1,5
    dan produk menjadi 1 → hapus → daftar kembali 4 aturan.
  - Hak akses: tanpa login **401**, pengguna biasa **403** untuk GET dan POST.
  - Browser: halaman menampilkan 4 kartu aturan; form tambah aturan tampil; aturan uji berhasil
    dibuat lewat UI dengan label "Kebutuhan skincare", "Nilai: Menenangkan kulit", "Bonus +1.5"
    dan 1 produk terkait; aturan uji dihapus lewat UI; jumlah kartu kembali 4.
  - Tidak ada error console baru (error 401 lama berasal dari sesi uji yang sudah logout).
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0; route `/admin/aturan` ikut
    ter-build.
- **Error:** tidak ada.
- **Perbaikan:** halaman dipisah dari `/admin/kuesioner` agar tiap halaman tetap fokus dan
  mudah dipakai; kuesioner menautkan ke halaman aturan.
- **File:** `src/app/admin/aturan/page.tsx`, `src/components/RuleProductPicker.tsx`,
  `src/app/admin/layout.tsx`, `src/app/admin/kuesioner/page.tsx`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: halaman admin untuk mengelola aturan rekomendasi`
- **Menunggu mahasiswa:** periksa Tahap 6; ketik "LANJUT" untuk Tahap 7 (pengujian & dokumentasi).

---

## 2026-12-25 Pengembangan lanjutan — Tahap 7: pengujian menyeluruh, dokumentasi, dan screenshot

- **Prompt mahasiswa:** "lanjut".
- **Yang dikerjakan:**
  - Menguji ulang seluruh alur setelah 7 fitur personalization: build/typecheck/lint, halaman,
    auth/role, kuesioner 5 pertanyaan, rekomendasi + alasan, rutinitas, riwayat, kepemilikan data,
    perbandingan, CRUD produk/kuesioner/aturan, unggah gambar, dan dashboard.
  - Mengambil ulang **18 screenshot** dengan Chrome headless (CDP) pada viewport desktop 1280×900
    dan mobile 390×844, termasuk halaman baru `/admin/aturan` dan form aturannya.
  - Menghapus screenshot lama yang sudah tidak sesuai (alur 4 pertanyaan) dan menggantinya dengan
    nama file baru yang berurutan.
  - Memperbarui `README.md`, `AGENTS.md`, `docs/PENGUJIAN.md`, `docs/LAPORAN.md`, `docs/DESIGN.md`,
    `docs/PRD.md`, `docs/RENCANA.md`, `docs/SLIDE.md`, `docs/SCREENSHOT.md`, dan `docs/DEPLOY.md`
    agar konsisten dengan implementasi: 5 pertanyaan, 8 tabel, 29 route, 18 screenshot, rutinitas,
    perbandingan, dan aturan admin.
  - Menghapus akun/riwayat uji sementara setelah pengujian; database kembali ke 3 pengguna,
    24 produk, 5 pertanyaan, 8 kuesioner, 24 rekomendasi, dan 4 aturan.
- **Hasil / bukti (nyata):**
  - `npm run typecheck`, `npm run lint`, `npm run build` exit 0; **29 route** ter-build.
  - `GET /api/products` 24 produk; `GET /api/quiz-questions` 5 pertanyaan
    (`skin_type, concerns, need, sensitivity, texture_pref`).
  - Login admin/user berhasil; `GET /api/admin/rules` tanpa sesi **401**, sebagai user **403**.
  - Akun baru: riwayat 0; membuka hasil milik orang lain **403**.
  - Submit kuesioner 5 jawaban: `mode=rule_match`, 3 item, contoh #1
    *Bright Stuff for Acne Prone Skin Face Wash 100ml* 100%, #2 *Ms. Pimple Acne Solution
    Moisturizing Gel* 100%, #3 *Bright Stuff for Acne Prone Skin Face Wash 50ml* 95%.
  - Detail hasil: `profile.sensitivity=high`; rutinitas pagi 3 langkah (2 rekomendasi + 1 pelengkap
    sunscreen), malam 2 langkah.
  - Submit tanpa sensitivitas **422**; riwayat akun uji 2 item dengan urutan terbaru di atas.
  - `npm run eval`: precision@3 **0.967**, recall@3 **0.445**, baseline **0.400/0.174**,
    hard-filter **100%**, fallback **0/20**, deterministik **YA**.
  - Halaman `/`, `/kuesioner`, `/riwayat`, `/login`, `/register`, `/produk/15`, `/hasil/8`,
    `/admin`, `/admin/produk`, `/admin/katalog`, `/admin/kuesioner`, `/admin/aturan` → **HTTP 200**.
  - Database akhir: `users=3 products=24 questions=5 assessments=8 recommendations=24 rules=4`.
  - Screenshot diperiksa satu per satu (hasil, rutinitas, riwayat, perbandingan, admin aturan,
    form aturan, mobile) dan tidak ada layout terpotong.
- **Error / kendala saat pengujian (sudah diperbaiki):**
  - Skrip uji awal memakai `assessment.id` dan `routine.morning.step`; API mengembalikan
    `assessment_id` dan field `order`. Skrip diperbaiki, bukan kode aplikasi.
  - Skrip screenshot awal memakai teks halaman lama ("Langkah 1 dari 4", "Katalog produk Emina")
    dan selektor pilihan yang salah; diperbaiki ke teks/kelas yang benar.
  - Beautify: nama file screenshot lama bertabrakan dengan urutan baru, sehingga file lama dihapus
    lebih dulu sebelum menulis ulang.
- **Perbaikan:** dokumentasi diselaraskan ke angka dan fitur terbaru; screenshot memakai satu
  skrip otomatis agar ukuran dan urutan konsisten. Skrip screenshot sementara tidak di-commit.
- **File:** `README.md`, `AGENTS.md`, `docs/PENGUJIAN.md`, `docs/LAPORAN.md`, `docs/DESIGN.md`,
  `docs/PRD.md`, `docs/RENCANA.md`, `docs/SLIDE.md`, `docs/SCREENSHOT.md`, `docs/DEPLOY.md`,
  `docs/AGENT_LOG.md`, `docs/screenshots/*` (18 file).
- **Commit:** `docs: perbarui pengujian dan dokumentasi fitur personalisasi`
- **Menunggu mahasiswa:** periksa Tahap 7. Deploy online masih menunggu akun Neon/GitHub/Vercel.

---

## 2026-12-25 Redesain visual — “editorial color-block” untuk landing, katalog, dan hasil

- **Prompt mahasiswa:** "apakah bisa membuat desain berwarna yang bagus dan seperti tidak kelihatan memakai AI",
  lalu memilih arah **Editorial color-block** dengan cakupan **landing + katalog + hasil**.
- **Yang dikerjakan:**
  - Menetapkan bahasa visual editorial: judul serif **Fraunces**, teks isi **Inter**, garis tipis,
    label kapital kecil, nomor besar, dan blok warna yang menyentuh tepi. Palet inti Emina tetap
    (`#FFF8F5`, `#F8DCE6`, `#E97B9D`, `#DCD3F2`, `#342C35`) dengan aksen persimmon, butter, sage,
    dan sky.
  - **Landing** ditata ulang: hero asimetris + kolase produk, strip klaim, tiga langkah bernomor,
    katalog dengan filter garis, dan ajakan kuesioner berlatar lavender.
  - **Katalog**: kartu produk memakai bingkai warna bergantian dengan “mat” putih untuk packshot,
    label kategori tunggal, harga dan jenis kulit yang ringkas; filter kategori menjadi tab garis.
  - **Halaman hasil**: ringkasan profil menjadi lembar data berpetak, judul serif, kartu rekomendasi
    dengan nomor peringkat besar, persentase kecocokan, manfaat, jenis kulit, dan blok alasan.
  - **Rutinitas, navbar, footer, dan alert** diselaraskan dengan gaya yang sama tanpa mengubah logika.
  - Memangkas **1px garis gelap bawaan** pada dua file packshot (`cleanser-niacinamide.png`,
    `micellar-hyalubright.png`) agar tidak tampak sebagai garis di kartu.
- **Hasil / bukti (nyata):**
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0 (29 route).
  - Pratinjau Chrome headless 1280×900 dan 390×844: landing, katalog, dan hasil diperiksa satu per
    satu; tidak ada overflow horizontal; login demo `200`; `/hasil/8` tampil.
  - Pemeriksaan piksel pada kartu katalog: tidak ada lagi garis panjang setelah packshot dipangkas.
  - API `GET /api/products` 200 dan database tetap 24 produk.
- **Error / kendala (sudah ditangani):**
  - PostgreSQL lokal berhenti saat pengerjaan → login `500` dan API `ECONNREFUSED`; dinyalakan lagi
    dengan `pg_ctl.exe`, lalu login `200`.
  - Server pratinjau sempat mati karena perintah induk dihentikan → dijalankan ulang dengan
    `Start-Process` dan diverifikasi `HTTP 200`.
  - Packshot berlatar putih tampak seperti kotak di atas warna pastel → diberi mat putih dengan
    bingkai warna; kategori yang tertulis dua kali dihapus salah satunya.
  - Dua packshot memiliki garis gelap 1px di baris teratas → dipangkas 1px (produk tidak berubah).
- **Perbaikan:** dokumentasi bahasa visual di `docs/DESIGN.md` diperbarui (Fraunces, aksen, bingkai
  packshot). Screenshot dokumentasi **belum** diambil ulang pada langkah ini karena arah desain masih
  mungkin disesuaikan; akan diperbarui setelah mahasiswa menyetujui tampilan.
- **File:** `src/app/globals.css`, `src/app/layout.tsx`, `src/app/(site)/page.tsx`,
  `src/app/(site)/hasil/[id]/page.tsx`, `src/components/ProductCard.tsx`,
  `src/components/RecommendationCard.tsx`, `src/components/RoutineGuide.tsx`,
  `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/Alert.tsx`,
  `public/products/cleanser-niacinamide.png`, `public/products/micellar-hyalubright.png`,
  `docs/DESIGN.md`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: redesain editorial color-block untuk landing, katalog, dan hasil`
- **Catatan:** permintaan awal menyebut Poppins/Inter; mahasiswa memilih arah editorial dengan serif
  untuk judul, sehingga Fraunces dipakai untuk judul dan Inter tetap untuk teks isi. Palet inti dan
  radius kartu 12px dipertahankan.
- **Menunggu mahasiswa:** periksa tampilan. Bila setuju, langkah berikutnya mengambil ulang 18
  screenshot dokumentasi dan menyelaraskan `docs/SCREENSHOT.md`.

---

## 2026-12-25 Dokumentasi — 18 screenshot diperbarui ke desain editorial

- **Prompt mahasiswa:** "lanjutkan agar sistem berisi gambarnya".
- **Yang dikerjakan:**
  - Mengambil ulang seluruh **18 screenshot** di `docs/screenshots/` dari aplikasi hasil build
    produksi (`http://127.0.0.1:3100`) memakai Chrome headless + CDP. Ukuran desktop 1280×900,
    mobile 390×844; khusus form aturan 1280×1050 agar seluruh form terlihat.
  - Skenario yang direkam: login akun demo, kuesioner dijawab tiga langkah agar pertanyaan
    sensitivitas tampil, panel bandingkan **#3 (sensitif) vs #8 (berminyak)**, dan modal tambah aturan.
  - Perbaikan yang ditemukan saat memeriksa hasil screenshot:
    - Halaman login dan register masih menulis **"4 langkah"/"4 pertanyaan"**, padahal kuesioner
      berisi **5 pertanyaan** → teks diperbaiki menjadi 5.
    - Badge "Kecocokan 100%" di hero menutupi nama produk dan label "Pilihan #1" → badge digeser ke
      atas baris caption dan label dibuat tidak terpotong dua baris.
    - Aktivitas di dashboard admin masih menampilkan **nama akun uji yang asli** → nama akun uji
      diganti menjadi **"Pengguna Uji"** di database demo. Data lain (email, riwayat, jumlah) tidak
      diubah.
- **Hasil / bukti:**
  - 18 file PNG tertimpa dan diperiksa satu per satu (landing, katalog, detail, kuesioner, hasil,
    rutinitas, riwayat, perbandingan, login, register, 5 halaman admin, form aturan, mobile).
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0; login demo user dan
    admin `200`; API produk `200`.
- **Error / kendala (sudah ditangani):**
  - Profil Chrome menyimpan sesi admin dari proses sebelumnya, sehingga percobaan pertama membuat
    `01`, `10`, dan `11` tampil sebagai admin. Diperbaiki dengan logout sebelum mengambil ulang.
  - Tiga screenshot sempat memakai navbar admin pada landing publik; diambil ulang setelah logout.
- **File:** `docs/screenshots/*` (18 file), `docs/SCREENSHOT.md`, `docs/AGENT_LOG.md`,
  `src/app/(site)/page.tsx`, `src/app/(site)/login/page.tsx`, `src/app/(site)/register/page.tsx`.
- **Commit:** `fix: selaraskan jumlah langkah kuesioner dan posisi badge hero` dan
  `docs: perbarui 18 screenshot dokumentasi desain editorial`.
- **Catatan:** data akun uji hanya diubah namanya menjadi "Pengguna Uji" agar screenshot bebas nama
  pribadi; akun dan riwayatnya tetap ada. Angka dashboard mengikuti database saat pengambilan
  (24 produk, 3 pengguna, 9 kuesioner, 27 rekomendasi).
- **Menunggu mahasiswa:** periksa screenshot. Deploy online masih menunggu akun Neon/GitHub/Vercel.

---

## 2026-12-25 Kuesioner — pilihan sebelum mengulang kuesioner

- **Prompt mahasiswa:** "jika sudah mengisi kuisioner maka jangan mengulangi dulu berikan pilihan
  untuk pengguna apakah ingin mengulang kuisioner atau tetap di halaman yang sudah muncul di
  setelah kuisioner".
- **Yang dikerjakan:**
  - Halaman `/kuesioner` sekarang membaca `GET /api/assessments`. Jika pengguna sudah punya hasil,
    yang tampil lebih dulu adalah layar pilihan berisi ringkasan hasil terakhir (nomor, tanggal,
    jenis kulit, kebutuhan) dengan dua tombol: **Lihat hasil saya** (ke `/hasil/{id}`) dan
    **Isi kuesioner baru**.
  - Kuesioner baru hanya terbuka setelah pengguna memilih “Isi kuesioner baru”.
  - Tombol yang memang bermaksud mengulang — **Ulangi kuesioner** di halaman hasil dan
    **Kuesioner baru** di riwayat — memakai `/kuesioner?mulai=1` agar langsung membuka kuesioner.
  - Admin tetap melihat layar “Admin tidak mengisi kuesioner”. Pengguna yang belum masuk tetap bisa
    mengisi kuesioner seperti sebelumnya.
  - Menambah screenshot `19-kuesioner-pilihan.png`; memperbarui `04`, `05`, `08`, dan `12` karena
    alur kuesioner dan data demo berubah. `docs/SCREENSHOT.md`, `docs/DESIGN.md`, dan
    `docs/PENGUJIAN.md` diselaraskan.
- **Hasil / bukti (pengujian otomatis Chrome + CDP):**
  - `gateShown: true`, ringkasan menampilkan hasil terakhir `#16` (Berminyak, Mengontrol minyak).
  - `primaryHref: /hasil/16`; klik tombol membuka `/hasil/16` dan judul hasil tampil.
  - `retakeOpensQuiz: true` (tombol “Isi kuesioner baru”).
  - `retakeFromResult: true` (tombol “Ulangi kuesioner” langsung membuka kuesioner).
  - `directQuiz: true` dan `directSkipsGate: true` untuk `/kuesioner?mulai=1`.
  - `guestQuiz: true`, `guestNoGate: true`, `guestAlert: true`.
  - `adminScreen: true` untuk akun admin.
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0.
- **Error / kendala (sudah ditangani):**
  - Percobaan pertama membaca `?mulai=1` lewat `useState` initializer; pada navigasi client-side
    dari halaman hasil, layar pilihan tetap muncul. Diperbaiki dengan `useSearchParams()` di dalam
    `Suspense`, lalu diuji ulang dan berhasil.
  - `next build` sempat gagal `EPERM` karena server lokal masih memegang folder `.next`; server
    dihentikan dan `.next` dihapus sebelum build.
  - Database demo bertambah satu hasil (`#16`) saat pengambilan screenshot, sehingga angka dashboard
    menjadi 10 kuesioner dan 30 rekomendasi. Screenshot `08` dan `12` diambil ulang agar sesuai.
- **File:** `src/app/(site)/kuesioner/page.tsx`, `src/app/(site)/hasil/[id]/page.tsx`,
  `src/app/(site)/riwayat/page.tsx`, `docs/screenshots/04,05,08,12,19`, `docs/SCREENSHOT.md`,
  `docs/DESIGN.md`, `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: beri pilihan sebelum mengulang kuesioner` dan
  `docs: catat pilihan ulang kuesioner dan perbarui screenshot`.
- **Menunggu mahasiswa:** coba alur kuesioner dengan akun demo. Deploy masih menunggu akun
  Neon/GitHub/Vercel.

---

## 2026-12-25 Login & Daftar — desain editorial color-block

- **Prompt mahasiswa:** "Rapikan desain login/register (Recommended)" — samakan halaman login dan
  register dengan gaya editorial tanpa mengubah logika auth.
- **Yang dikerjakan:**
  - `login/page.tsx` dan `register/page.tsx` ditulis ulang tampilannya: latar cream, headline serif
    Fraunces dengan aksen italic persimmon, panel formulir berbingkai tipis dengan kepala panel
    bergaris, input siku, tombol demo bergaya blok warna.
  - Panel cerita login memakai packshot Water Calming Gel dalam bingkai pink, kartu kecil Bright
    Stuff dengan bayangan offset, stiker "5 pertanyaan · 3 produk", dan daftar keunggulan bergaris.
  - Panel register memakai daftar langkah 01–03 bergaris dan strip lavender berisi 3 packshot.
  - Logika form, validasi, pemanggilan API, dan tautan tidak diubah.
  - Kelas lama yang hanya dipakai halaman ini (`.auth-canvas`, `.auth-stage`, `.auth-card`,
    `.auth-demo`, `.btn-luxe`, `.hero-wash`) dihapus dari `globals.css`.
  - Screenshot `10-login.png` dan `11-register.png` diambil ulang.
- **Hasil / bukti (Chrome headless + CDP, 1280×900 dan 390×844):**
  - `loginOverflow: { scrollW: 1280, clientW: 1280 }`, `registerOverflow` sama.
  - Mobile: `scrollW: 390, clientW: 390` untuk login dan register.
  - `demoFilled: true` (tombol akun demo mengisi email), `loginStatus: 200`.
  - `strengthLabel: "Kuat"` setelah password `Rahasia123!` — indikator kekuatan tetap berfungsi.
  - `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run build` exit 0.
- **Error / kendala (sudah ditangani):**
  - Screenshot pertama menampilkan packshot kosong karena gambar belum selesai dimuat; skrip
    ditambah penantian `img.decode()` sebelum menangkap layar.
  - Headline sempat turun tiga baris dan panel kiri terpotong di 900px; ukuran headline, lebar
    bingkai, dan jarak vertikal dikecilkan hingga seluruh isi muat.
  - `next build` perlu menghentikan server lokal dan menghapus `.next` lebih dulu (EPERM).
- **File:** `src/app/(site)/login/page.tsx`, `src/app/(site)/register/page.tsx`,
  `src/app/globals.css`, `docs/screenshots/10-login.png`, `docs/screenshots/11-register.png`,
  `docs/DESIGN.md`, `docs/PENGUJIAN.md`, `docs/SCREENSHOT.md`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: samakan desain login dan daftar dengan gaya editorial` dan
  `docs: perbarui screenshot dan catatan halaman login/daftar`.
- **Menunggu mahasiswa:** periksa tampilan login/register. Deploy masih menunggu akun
  Neon/GitHub/Vercel.

---

## 2026-12-25 Pemeriksaan menyeluruh — audit otomatis semua halaman

- **Prompt mahasiswa:** "lanjut" (melanjutkan pilihan pemeriksaan menyeluruh).
- **Yang dikerjakan:**
  - Audit otomatis dengan Chrome headless + Chrome DevTools Protocol pada build produksi
    `http://127.0.0.1:3100`.
  - Memeriksa katalog (pencarian + filter), detail produk, login pengguna, submit kuesioner 5
    langkah, halaman hasil + rutinitas, riwayat, panel bandingkan, dan seluruh halaman admin.
  - Memeriksa akses tamu/pengguna lain: API hasil harus 401 untuk tamu dan 403 untuk pemilik lain;
    API admin harus 401/403.
  - Memeriksa overflow horizontal 390×844 (halaman pengguna) dan 1280×900 (halaman admin), serta
    error console.
  - Tabel pembatasan halaman di `docs/DESIGN.md` §7 dikoreksi: tamu tidak di-redirect paksa, tetapi
    API menolak (401) dan halaman menampilkan ajakan masuk. Kuesioner tetap boleh dicoba tamu.
- **Hasil / bukti:**
  - Katalog 24 produk; pencarian "niacinamide" 2 produk; kategori Pelembap 6 produk; jenis kulit
    Berminyak 22 produk.
  - Submit kuesioner -> `/hasil/17`, `rule_match`, 3 rekomendasi + rutinitas; riwayat 9 kartu.
  - Bandingkan: 2 pilihan, 2 kolom hasil, catatan netral tampil.
  - Tamu `/hasil/8`: API 401, halaman "Silakan masuk terlebih dahulu", tanpa data rekomendasi.
  - Tamu API admin 401; pengguna biasa API admin 403; hasil milik akun lain 403; hasil sendiri 200.
  - Dashboard admin cocok dengan API (24 produk, 3 pengguna, 11 kuesioner, 33 rekomendasi saat itu).
  - Admin: 24 baris produk, 5 pertanyaan, 24 kartu katalog, 4 aturan; semua modal terbuka; validasi
    "Nama produk minimal 2 karakter." muncul saat submit kosong.
  - Overflow 390px dan 1280px: `scrollWidth === clientWidth` di semua halaman yang diuji.
  - `consoleErrors: []` (tidak ada error console).
  - Data uji `#17` dihapus lewat SQL; database kembali ke 10 kuesioner dan 30 rekomendasi.
- **Error / kendala (sudah ditangani):** skrip audit pertama mencari tombol "Pelembab" padahal label
  aplikasi "Pelembap", sehingga filter kategori tidak terpicu. Setelah label dibetulkan, hasilnya
  6 produk. Tidak ada bug aplikasi yang ditemukan.
- **File:** `docs/PENGUJIAN.md`, `docs/DESIGN.md`, `docs/AGENT_LOG.md`. Tidak ada perubahan kode
  aplikasi pada tahap ini.
- **Commit:** `docs: catat hasil audit menyeluruh dan koreksi tabel akses halaman`.
- **Menunggu mahasiswa:** deploy online masih menunggu akun Neon/GitHub/Vercel.

---

## 2026-12-25 Persiapan Deploy — simulasi database kosong

- **Prompt mahasiswa:** "lanjut" (melanjutkan persiapan deploy).
- **Yang dikerjakan:**
  - Memeriksa ulang `docs/DEPLOY.md`, `.env.example`, `.gitignore`, `next.config.ts`, dan skrip
    database. Semua halaman berupa komponen klien, sehingga `next build` tidak membutuhkan
    database saat build — cocok untuk Vercel.
  - Membuat database sementara `skinmatch_deploy_check`, menjalankan `scripts/init-db.mjs` dengan
    `DATABASE_URL` ke database itu (perintah yang sama seperti untuk Neon), lalu menjalankan
    `next start -p 3101` dengan database baru tersebut.
  - Menguji API pada database kosong: katalog, pertanyaan, register, submit kuesioner, detail
    hasil, riwayat, login admin, dashboard, dan penolakan admin mengisi kuesioner.
  - Memperbarui `docs/DEPLOY.md` (bagian 1.1 + perbaikan catatan versi Node) dan
    `docs/PENGUJIAN.md` (bagian 4.2).
- **Hasil / bukti (nyata):**
  - `init-db`: 21 perintah SQL, 2 akun demo, 24 produk, 5 pertanyaan, 4 aturan, 3 kuesioner dummy,
    8 tabel.
  - `GET /` 200; `/api/products` 24; `/api/quiz-questions` 5.
  - Tamu: `/api/assessments` 401, `/api/admin/dashboard` 401.
  - Register 201 + cookie `sm_session`; submit kuesioner 201 dengan 3 rekomendasi `rule_match`;
    detail sendiri 200 (3 item, 2 alasan/produk, rutinitas pagi/malam); riwayat 1.
  - Login admin 200; dashboard 24 produk, 3 pengguna, 4 kuesioner, 12 rekomendasi; admin submit
    kuesioner 403.
  - Database sementara dihapus; data demo utama tetap 10 kuesioner dan 30 rekomendasi.
- **Error / kendala (sudah ditangani):**
  - Skrip pembuat database sementara sempat gagal `ERR_MODULE_NOT_FOUND` karena dijalankan dari
    folder temp (di luar `node_modules`); dipindah sementara ke folder proyek lalu dihapus.
  - `--env-file` sempat gagal membaca `DATABASE_URL` karena file ditulis dengan BOM; file env
    sementara ditulis ulang tanpa BOM.
- **File:** `docs/DEPLOY.md`, `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`. Tidak ada perubahan kode
  aplikasi.
- **Commit:** `docs: catat simulasi deploy dengan database kosong`.
- **Menunggu mahasiswa:** akun Neon/GitHub/Vercel untuk deploy online.

---

## 2026-12-25 Aksesibilitas — audit kontras, heading, dan nama tombol

- **Prompt mahasiswa:** "lanjut" (melanjutkan pemeriksaan setelah deploy tertunda).
- **Yang dikerjakan:**
  - Audit aksesibilitas otomatis dengan Chrome headless + Chrome DevTools Protocol pada build
    produksi `http://127.0.0.1:3100`, mencakup 18 keadaan halaman (publik, pengguna, admin, mobile).
  - Memeriksa jumlah `h1`, urutan heading, `alt` gambar, label field, nama tombol/tautan, ID ganda,
    kontras teks (rumus WCAG), dan ukuran target sentuh.
  - Memperbaiki temuan: menyesuaikan tiga token warna, cincin fokus, struktur heading login dan
    admin tamu, `aria-label` tombol hapus ikon, serta tinggi tautan navigasi/footer.
  - Mengambil ulang seluruh 19 screenshot setelah warna berubah, dengan cookie dibersihkan lebih
    dulu agar halaman publik tampil sebagai tamu.
- **Hasil / bukti (nyata):**
  - Sebelum: 43 pelanggaran kontras di 7 halaman (mis. `#CF5C81` di putih = 3.82:1;
    `#E4572E` di kertas = 3.24:1; `#6C6270` di lavender = 4.05:1), 2 halaman dengan `h1` tidak
    tepat satu (login 2, admin tamu 0), dan 9 tombol hapus tanpa nama aksesibel.
  - Sesudah: 0 pelanggaran kontras, semua halaman `h1 = 1`, 0 tombol tanpa nama, 0 field tanpa
    label, 0 ID ganda. Sisa target <24px hanya tautan di dalam kalimat (pengecualian WCAG 2.5.8).
  - `npm run typecheck` exit 0, `npm run lint` exit 0, `npm run build` exit 0
    ("Compiled successfully in 10.8s").
  - Screenshot: 18 file 1280x900, `17-form-aturan.png` 1280x1050, `18-mobile-landing.png` 390x844.
- **Error / kendala (sudah ditangani):**
  - Screenshot awal sempat menampilkan header admin di halaman publik karena profil Chrome
    menyimpan cookie sesi lama. Skrip diubah untuk membersihkan cookie di awal
    (`Network.clearBrowserCookies`), lalu semua gambar diambil ulang.
  - Perubahan `py-0.5` belum cukup menaikkan tautan navigasi ke 24px (tetap 21.5px); diganti
    `py-1` sehingga tinggi menjadi 25.5px.
- **File:** `src/app/globals.css`, `src/components/Navbar.tsx`, `src/app/(site)/login/page.tsx`,
  `src/app/(site)/produk/[id]/page.tsx`, `src/app/admin/layout.tsx`,
  `src/app/admin/kuesioner/page.tsx`, `src/app/admin/aturan/page.tsx`,
  `docs/screenshots/*.png`, `docs/DESIGN.md`, `docs/PENGUJIAN.md`, `docs/SCREENSHOT.md`.
- **Commit:** `fix: tingkatkan kontras dan aksesibilitas antarmuka` +
  `docs: perbarui screenshot setelah penyelarasan kontras`.
- **Menunggu mahasiswa:** deploy online masih menunggu akun Neon/GitHub/Vercel.

---

## 2026-12-25 Aksesibilitas lanjutan — uji alur dengan keyboard saja

- **Prompt mahasiswa:** "lanjut" (melanjutkan pekerjaan setelah audit kontras).
- **Yang dikerjakan:**
  - Menulis skrip uji end-to-end yang hanya memakai `Tab`, `Enter`, dan ketikan teks
    (Chrome headless + Chrome DevTools Protocol), tanpa klik mouse.
  - Menguji login, kuesioner 5 langkah, halaman hasil, dan gerbang "sudah punya hasil".
  - Memperbaiki perpindahan fokus antar-langkah kuesioner: judul pertanyaan diubah dari
    `legend` menjadi `h2` yang dapat difokuskan, lalu fokus dipindahkan otomatis saat langkah
    berganti.
  - Menjalankan ulang audit aksesibilitas 18 keadaan halaman pada build terbaru.
- **Hasil / bukti (nyata):**
  - Login keyboard: field email dan password tercapai, nilai terbaca
    (`user@skinmatch.demo`, panjang password 8), tombol "Masuk" tercapai, Enter berhasil,
    diarahkan ke `/kuesioner`, nama "Pengguna Demo" tampil.
  - Kuesioner keyboard: 5 langkah berhasil, `aria-pressed` menjadi `true` setiap pilihan,
    tombol berubah menjadi "Lihat Rekomendasi" di langkah 5, submit menghasilkan halaman
    hasil dengan judul "Rekomendasi untukmu.", 8 kartu produk, dan 3 badge persentase.
  - Fokus setelah "Lanjut": `H2` berisi pertanyaan berikutnya dengan cincin
    `solid 2px rgb(166, 62, 95)` — terlihat dan terbaca pembaca layar.
  - Gerbang: tombol "Isi kuesioner baru" tercapai dengan Tab dan membuka kuesioner langkah 1.
  - Error konsol selama alur: 0.
  - Audit ulang: 18 halaman, 0 pelanggaran kontras, 0 halaman dengan `h1` tidak tepat satu,
    0 heading melompat, 0 tombol tanpa nama. Target <24px tinggal 8 tautan di dalam kalimat
    pada 4 halaman (pengecualian WCAG 2.5.8).
  - `npm run typecheck` exit 0, `npm run lint` exit 0, `npm run build` exit 0
    ("Compiled successfully in 11.0s").
- **Error / kendala (sudah ditangani):**
  - Uji pertama selalu berhenti di `BODY`: jendela Chrome headless tidak dianggap fokus,
    sehingga `Tab` tidak berpindah. Diperbaiki dengan `Emulation.setFocusEmulationEnabled`
    dan `Page.bringToFront`.
  - Potongan debug sempat salah kutip (`location is not defined` di sisi Node); diperbaiki
    dengan mengevaluasi ekspresi di dalam template string.
  - Dua hasil uji (assessment id 18 dan 19) dihapus lagi dari database demo agar jumlahnya
    kembali 10 hasil / 30 rekomendasi.
- **File:** `src/app/(site)/kuesioner/page.tsx`, `docs/PENGUJIAN.md`,
  `docs/DESIGN.md`, `docs/AGENT_LOG.md`.
- **Commit:** `fix: pindahkan fokus ke pertanyaan kuesioner berikutnya` +
  `docs: catat uji alur keyboard dan penyelarasan fokus`.
- **Menunggu mahasiswa:** deploy online masih menunggu akun Neon/GitHub/Vercel.

---

## 2026-12-25 Persiapan deploy — pemeriksaan pra-deploy dan uji asap otomatis

- **Prompt mahasiswa:** "lanjut" / "lanjutkan" (melanjutkan ke tahap deploy).
- **Yang dikerjakan:**
  - Memeriksa kesiapan deploy tanpa membuat akun baru: lockfile, nama environment variable,
    penanganan cookie di HTTPS, dan kebocoran rahasia di repo.
  - Membuktikan build tidak membutuhkan database: `npm run build` dijalankan dengan
    `DATABASE_URL` diarahkan ke port mati.
  - Menambahkan `scripts/smoke.mjs` + `npm run smoke`: 9 pemeriksaan untuk aplikasi yang
    berjalan (lokal atau hasil deploy), hanya memakai `fetch` bawaan Node.
  - Memperbarui `docs/DEPLOY.md` (bagian 0.1, 4.1, checklist) dan `README.md`.
- **Hasil / bukti (nyata):**
  - Build dengan database tidak terjangkau: **exit 0** (`Compiled successfully`); rute API
    tercatat `ƒ (Dynamic)` dan halaman publik `○ (Static)`.
  - `npm run smoke` ke `http://127.0.0.1:3100`: **9/9 lolos** — landing 200, 24 produk,
    5 pertanyaan, tamu ditolak 401 (dua endpoint), login demo 200 + cookie, 8 hasil milik
    pengguna demo (terbaru #16), `/hasil/16` 200, pengguna biasa ke API admin 403.
  - `npm run typecheck` exit 0, `npm run lint` exit 0, `npm run build` exit 0
    ("Compiled successfully in 12.4s", 29 route).
  - Pemeriksaan env: hanya `DATABASE_URL`, `DATABASE_SSL`, `SESSION_SECRET`, `COOKIE_SECURE`,
    `NODE_ENV` dipakai; keempat yang wajib sudah tercantum di `docs/DEPLOY.md` §3.
- **Error / kendala (sudah ditangani):**
  - Penggantian teks massal lewat PowerShell (`Get-Content`/`Set-Content`) merusak karakter
    non-ASCII di `docs/DEPLOY.md` (em dash dan tanda § menjadi mojibake). File dipulihkan dengan
    `git checkout`, lalu suntingan diulang memakai alat edit yang mempertahankan UTF-8.
    Verifikasi ulang: tidak ada karakter rusak.
- **File:** `scripts/smoke.mjs`, `package.json`, `README.md`, `docs/DEPLOY.md`,
  `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`.
- **Commit:** `feat: tambah skrip uji asap untuk lokal dan hasil deploy` +
  `docs: catat pemeriksaan pra-deploy dan uji asap`.
- **Menunggu mahasiswa:** akun Neon/GitHub/Vercel untuk deploy online; setelah URL ada,
  jalankan `npm run smoke -- <url>`.

## 2026-12-25 Deploy online — GitHub, Neon, dan Vercel

- **Prompt mahasiswa:** "coba gabungkan ke sini" (repo GitHub), "apakah ini bisa?"
  (repo `UAS-Natisha`), "tolong pandu saya", "saya sudah sampai di no 2", "sudah".
- **Yang dikerjakan:**
  - Menghubungkan repo lokal ke GitHub. Repo `tugas-UAS-` ternyata hanya berisi README otomatis;
    mahasiswa kemudian memberi repo `UAS-Natisha`, dan `origin` diarahkan ke sana.
  - Push seluruh riwayat (44 commit, 129 file) dengan
    `--force-with-lease=main:93b6bcf…` karena remote hanya punya README. Repo `tugas-UAS-`
    juga diisi dengan riwayat yang sama lewat remote sementara `tugas-uas` (tidak dihapus).
  - Autentikasi: kunci SSH belum terdaftar di akun (`/users/natisharevi1/keys` kosong, SSH
    ditolak `Permission denied (publickey)`), sehingga dipakai Git Credential Manager +
    OAuth Device Flow. Kredensial tersimpan di Windows Credential Manager; tidak ada token
    yang ditulis ke file/chat.
  - Membantu membuat project Neon `skinmatch` (region Singapore, connection pooling) dan
    mengisi `.env.deploy.local` (diabaikan Git) lewat Notepad agar connection string tidak
    lewat chat.
  - Menjalankan `node --env-file=.env.deploy.local scripts/init-db.mjs` ke Neon.
  - Memandu pengisian 4 environment variable di Vercel (Production) lewat impor `.env`,
    lalu redeploy.
- **Hasil / bukti (nyata):**
  - `local main` = `remote main` = `c3385e21bad2c028cc7efccca8bd6a2ec82edaa3`; 44 commit;
    `origin/main` berisi 129 file dan **hanya** `.env.example` untuk berkas env.
  - Seed Neon: `[ok] 21 perintah SQL`, 2 akun, 24 produk, 5 pertanyaan, 4 aturan,
    3 kuesioner; verifikasi 8 tabel.
  - Sebelum env diisi: `/api/products` dan `/api/quiz-questions` **500**.
    Setelah env + redeploy (status **Ready**): keduanya **200**.
  - `npm run smoke -- https://uas-natisha.vercel.app` → **9/9 lolos**
    (24 produk, 5 pertanyaan, tamu 401, login 200 + cookie, 3 hasil milik pengguna demo
    terbaru #1, `/hasil/1` 200, pengguna biasa ke API admin 403).
  - Cek visual browser: `/produk` menampilkan "24 produk ditampilkan" tanpa pesan error;
    header menampilkan `Masuk`/`Daftar`.
- **Error / kendala (sudah ditangani):**
  - Windows OpenSSH 9.x tidak bisa bernegosiasi KEX dengan GitHub; SSH dari Git portable
    (OpenSSH 10.6p2) bisa, tetapi kunci belum terdaftar di akun.
  - Lingkungan memaksa `GIT_TERMINAL_PROMPT=0` sehingga GCM menolak menampilkan kode;
    diatasi dengan mengeset variabel itu ke `1` hanya pada proses login.
  - `git credential-manager github login --no-ui` sempat gagal
    (`Cannot prompt because terminal prompts have been disabled`).
- **File:** `README.md` (bagian "Demo online"), `docs/DEPLOY.md` (§0 status, §4.1, §4.3 hasil
  deploy), `docs/AGENT_LOG.md`.
- **Commit:** `docs: catat hasil deploy online ke Vercel dan Neon`.

## 2026-12-26 Penyelesaian dokumen — uji manual produksi dan status akhir

- **Prompt mahasiswa:** "lanjut".
- **Yang dikerjakan:**
  - Menyelaraskan klaim status di `docs/PRD.md`, `docs/DESIGN.md`, `docs/LAPORAN.md`,
    `docs/RENCANA.md` dan `AGENTS.md` dari "deploy belum dilakukan" menjadi "live" + URL.
  - Menguji alur nyata di produksi: login pengguna demo, kuesioner 5 langkah, halaman hasil,
    riwayat + perbandingan dua hasil, login admin + dashboard, serta CRUD produk lewat API
    produksi (dibuat lalu dihapus).
  - Membersihkan data uji di database Neon (kuesioner #4) agar isinya kembali seperti hasil seed.
  - Memperbarui `docs/DEPLOY.md` §7 (checklist + §7.1 hasil uji manual) dan menambah
    `docs/PENGUJIAN.md` §4.7, termasuk catatan jujur bahwa langkah admin diuji lewat API.
- **Hasil / bukti (nyata):**
  - Kuesioner selesai → `/hasil/4` dengan 3 kartu, produk teratas 73% cocok; ringkasan profil
    Normal/Melembapkan/Rendah/Ringan/Jerawat.
  - Riwayat menampilkan 4 hasil; perbandingan #1 (24 Des, Berminyak) vs #4 (26 Des, Normal).
  - Dashboard admin: 24 produk, 2 pengguna, 4 kuesioner, 12 rekomendasi.
  - `POST /api/admin/products` → 201 (id 25), `PATCH` → 200 (harga 26000), `DELETE` → 200;
    `GET /api/products` kembali 24.
  - Pembersihan: `assessments` 4 → 3; akhir 24 produk, 2 pengguna, 5 pertanyaan, 4 aturan,
    3 kuesioner, 9 rekomendasi.
  - `npm run smoke -- https://uas-natisha.vercel.app` → 9/9 lolos (dijalankan sebelum uji manual).
- **Error / kendala (sudah ditangani):**
  - Percobaan pertama `POST /api/admin/products` dijawab **422 "Kategori tidak valid"** karena
    payload uji memakai nama kategori Indonesia dan field `skinTypes`. Setelah membaca
    `src/lib/labels.ts` + `validateProductCreate`, payload diperbaiki (`category: "moisturizer"`,
    `skin_types`, `needs`, `benefits`, `ingredients`) dan berhasil 201.
  - Skrip pembersihan di `%TEMP%` gagal `ERR_MODULE_NOT_FOUND` karena tidak ada `node_modules`;
    dijalankan ulang dari folder proyek dengan `node --env-file=.env.deploy.local --input-type=module`.
- **File:** `docs/PRD.md`, `docs/DESIGN.md`, `docs/LAPORAN.md`, `docs/RENCANA.md`, `AGENTS.md`,
  `docs/DEPLOY.md`, `docs/PENGUJIAN.md`, `docs/SLIDE.md`, `docs/AGENT_LOG.md`.
- **Commit:** `docs: selaraskan status live dan catat uji manual produksi`.

## 2026-12-26 Audit akhir — konsistensi dokumen dan gerbang kualitas

- **Prompt mahasiswa:** "lanjut".
- **Yang dikerjakan:**
  - Memindai seluruh `docs/*.md` + `README.md` untuk klaim yang sudah tidak berlaku
    ("belum di hosting publik"), angka yang tidak cocok, dan tautan/anchor rusak.
  - Memeriksa 19 file `docs/screenshots/` terhadap daftar di `docs/SCREENSHOT.md`:
    semua nama di daftar ada, tidak ada file yatim.
  - Mencatat batasan yang belum tertulis jujur: chip kategori Toner/Serum/Perawatan tetap
    tampil walau belum ada produknya, dan jumlah produk per kategori
    (13 pembersih, 6 pelembap, 5 tabir surya).
  - Menambahkan bagian **Batasan yang Diketahui** di `README.md` agar mudah dibaca dosen.
  - Memastikan tidak ada perubahan kode setelah build terverifikasi, lalu menjalankan ulang
    pemeriksaan statis.
- **Hasil / bukti (nyata):**
  - `git diff --stat c3385e2 HEAD -- src public db scripts package.json next.config.ts tsconfig.json`
    → **kosong** (kode tidak berubah sejak build sukses 29 route).
  - `npm run typecheck` → **exit 0**; keluaran `tsc --noEmit` tanpa pesan.
  - `npm run lint` → **exit 0** tanpa peringatan.
  - `GET https://uas-natisha.vercel.app/api/products` → 24 produk; kategori:
    `cleanser: 13`, `moisturizer: 6`, `sunscreen: 5`; tidak ada toner/serum/treatment.
  - Pemeriksaan tautan internal: hanya satu anchor (`README.md#akun-demo`) dan heading
    `### Akun demo` ada; tidak ada tautan file relatif yang rusak.
- **Error / kendala:** tidak ada. (Catatan: `Get-Content` di PowerShell menampilkan karakter
  non-ASCII sebagai mojibake di konsol, tetapi file tetap UTF-8 — diverifikasi dengan pencarian
  pola karakter rusak yang hasilnya kosong.)
- **File:** `README.md`, `docs/PENGUJIAN.md` (§6), `docs/AGENT_LOG.md`.
- **Commit:** `docs: audit konsistensi akhir dan batasan yang diketahui`.
