# AGENTS.md — Panduan Kerja AI Coding Agent

Dokumen ini adalah **kontrak kerja** antara pemilik proyek (mahasiswa) dan AI coding agent
(peran: system analyst, software architect, mentor programmer). Semua aturan di sini wajib
diikuti setiap saat.

- **Proyek:** Emina × SkinMatch — UAS "AI dalam Bisnis" (proyek individu, **Opsi A**).
- **Repo root:** folder `loreal-skinmatch/` (di dalam `Documents/Default Project/`).
- **Bahasa:** semua penjelasan ke mahasiswa dan teks UI memakai **Bahasa Indonesia yang sederhana**.
  Nama variabel/kolom/tabel dalam bahasa Inggris; komentar kode Bahasa Indonesia secukupnya.
- **Status:** Tahap 1–7 selesai kecuali deploy - fitur inti (DB, auth, CRUD produk, kuesioner + AI, rekomendasi beralasan, rutinitas, riwayat, perbandingan, aturan admin, dashboard, halaman) sudah dibuat, build sukses, diuji lokal, dan dievaluasi (bukti di `docs/AGENT_LOG.md` dan `docs/PENGUJIAN.md`). Dokumentasi (laporan, PRD, DESIGN, pengujian, slide, screenshot, deploy) sudah diselaraskan ke versi Emina. **Deploy sudah dilakukan** (Vercel + Neon, live di <https://uas-natisha.vercel.app>).

> Jangan menyentuh file/folder lain di luar `loreal-skinmatch/` (ada proyek lain di folder induk).

---

## 1. ATURAN KERJA (WAJIB)

1. Kerjakan **SATU TAHAP**, lalu **BERHENTI** dan tunggu mahasiswa mengetik **"LANJUT"**.
   Khusus Tahap 3–4: **berhenti setelah tiap fitur** dan tunggu "LANJUT".
2. Utamakan aplikasi yang **sederhana, selesai, dan stabil** daripada banyak fitur.
3. **Jangan mengarang** fakta, angka, sumber, hasil uji, atau wawancara. Tandai **ASUMSI** atau
   **DATA DUMMY**. Jika tidak bisa memverifikasi sumber, katakan terus terang.
4. **Jangan mengklaim fitur berhasil sebelum dijalankan dan diuji.** Tunjukkan perintah dan hasilnya.
5. **Commit kecil dan bermakna** setiap satu fitur selesai. **Jangan memalsukan tanggal commit.**
6. Catat di `docs/AGENT_LOG.md`: tanggal, prompt mahasiswa, hasil, error, perbaikan.
7. Setelah tiap fitur, jelaskan: **file yang diubah**, **alur kodenya**, dan **3 pertanyaan dosen
   beserta jawabannya**.
8. Jangan meminta/menulis kunci rahasia (API key, password) ke dalam file yang di-commit.
9. Jika ragu atau menemui hal di luar rencana (butuh dependency baru, layanan berbayar, data tidak
   jelas), **berhenti dan tanya mahasiswa** dulu.

---

## 2. Tech Stack Resmi

| Bagian | Pilihan | Catatan |
|---|---|---|
| Runtime | Node.js LTS | Terpasang portable (v26.15.1) di `%TEMP%\opencode\tools\node` (lihat §12) |
| Framework | Next.js (App Router) + React + TypeScript | Satu proyek: halaman + API. Next.js 16.5.3, Tailwind CSS v4 |
| Styling | Tailwind CSS | Responsif, mobile-first |
| Database | PostgreSQL (lokal: Postgres portable 18.7; online: Neon/Supabase) | Koneksi lewat `DATABASE_URL`; `DATABASE_SSL=true` untuk cloud yang mewajibkan SSL |
| Driver | `postgres` (postgres.js) | Wajib tag template `sql\`...\`` (parameterized); `prepare: false` untuk kompatibilitas pooler. Menggantikan rencana awal `@neondatabase/serverless` agar satu driver jalan di Postgres lokal & Neon |
| Auth | `bcryptjs` + `jose` (JWT HS256 di cookie HttpOnly) | Tanpa library auth berat |
| Validasi | fungsi manual di `src/lib/validation.ts` | Tanpa zod |
| AI | `src/lib/recommender.ts` (aturan berbobot / rule-based) | **Tanpa API luar / tanpa API berbayar**; deterministik |
| Evaluasi | `tsx` + `scripts/eval-recommender.ts` | `npm run eval` |
| Hosting | Vercel (free) + Neon (free) | Sudah dipakai: <https://uas-natisha.vercel.app> (Neon Singapore, pooling) |
| Git | Git CLI + remote GitHub/GitLab | Terpasang portable (MinGit 2.56.1); repo lokal sudah ada, remote belum |

Dilarang menambah dependency/framework lain tanpa persetujuan mahasiswa. Dilarang memakai layanan
berbayar (LLM API, OCR API, dsb.).

### Layanan/akun yang perlu dibuat mahasiswa saat dibutuhkan

- Akun **Neon** (database) → ambil connection string untuk `DATABASE_URL`.
- Akun **GitHub/GitLab** (repo) dan **Vercel** (hosting) → login lewat browser saat deploy.
- Jangan pernah meminta password akun tersebut ditulis di chat/file.

---

## 3. Struktur Folder

```text
loreal-skinmatch/
├─ AGENTS.md  README.md  package.json  .gitignore  .env.example
├─ db/        schema.sql
├─ data/      products.json  quiz-questions.json  eval_profiles.json (lama)
├─ scripts/   init-db.mjs  migrate-features.mjs  sync-products.mjs  eval-recommender.ts
├─ public/    products/ (packshot resmi Emina), uploads/
├─ docs/      PRD.md DESIGN.md RENCANA.md AGENT_LOG.md PENGUJIAN.md
│             LAPORAN.md SCREENSHOT.md SLIDE.md DEPLOY.md screenshots/
└─ src/
   ├─ app/          halaman (page.tsx) + route handler (api/**/route.ts)
   ├─ components/   Navbar, Footer, ProductCard, Alert, EmptyState, AdminProductForm
   └─ lib/          api.ts auth.ts db.ts labels.ts quiz-config.ts recommender.ts
                    types.ts useQuizQuestions.ts validation.ts
```

Detail tanggung jawab tiap file ada di `docs/DESIGN.md` §3.

---

## 4. Aturan Coding

- TypeScript **strict**; hindari `any` kecuali terpaksa (beri alasan singkat di komentar).
- File kecil dan fokus (target < 250 baris/file komponen; fungsi < 60 baris bila memungkinkan).
- Satu-satunya tempat logika AI adalah `src/lib/recommender.ts`; API dan skrip evaluasi memanggil
  fungsi yang **sama**.
- Teks UI, error, dan validasi: Bahasa Indonesia yang ramah dan jelas.
- Semua query SQL memakai tag template `sql\`...\`` dari `src/lib/db.ts` (postgres.js, parameterized);
  **tidak boleh** menyambung string SQL dengan input pengguna. Pengecualian: `scripts/init-db.mjs`
  menjalankan perintah dari file `db/schema.sql` lewat `sql.unsafe` (file lokal tetap, bukan input pengguna).
- Semua route handler:
  1. Cek sesi/role dulu (`requireUser` / `requireAdmin`) bila perlu;
  2. Validasi body/query (return **422** dengan pesan jelas);
  3. Jalankan query/logika;
  4. Return JSON konsisten: `{ error: "..." }` untuk gagal, data langsung untuk berhasil;
  5. Jangan membocorkan detail internal (stack trace, pesan SQL) ke pengguna.
- Tidak memakai `dangerouslySetInnerHTML`.
- Label harga format Rupiah (helper kecil, mis. `formatRupiah`).
- Tidak ada output AI yang dipalsukan dengan `if-else` atau `Math.random()`. Skor harus hasil
  perhitungan aturan berbobot yang deterministik.
- Data produk harus konsisten dengan `data/products.json` dan `docs/DESIGN.md` §8.

---

## 5. Aturan Keamanan

- Password **selalu** di-hash `bcryptjs` (10 rounds) sebelum disimpan; API tidak pernah mengembalikan
  `password_hash`.
- Sesi: JWT HS256 (`jose`) di cookie bernama `sm_session`;
  `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` hanya di produksi, `maxAge` 7 hari.
- `SESSION_SECRET` minimal 32 karakter acak, hanya di `.env.local` / environment Vercel.
- `.gitignore` wajib memuat: `node_modules/`, `.next/`, `.env*`, `!.env.example`,
  `*.log`, `.DS_Store`. **Cek `git status` sebelum commit.**
- Cek kepemilikan data: pengguna hanya boleh melihat assessment miliknya sendiri (admin tidak boleh
  mengubah hasil pengguna lain).
- Endpoint admin: `requireAdmin()` → 401 (belum login) / 403 (bukan admin).
- Jangan pakai data pribadi asli (nama/email/telepon nyata) — gunakan data dummy.

---

## 6. Aturan Data & AI

- Nama, harga, dan packshot produk berasal dari **situs resmi Emina** (`eminacosmetics.com/id`).
  Atribut katalog (jenis kulit, keluhan, kebutuhan, tekstur, popularitas) adalah **data olahan/
  kurasi** untuk demo dan evaluasi, bukan klaim resmi produsen.
- Proyek **tidak terafiliasi** dengan Emina/PT Paragon. UI/footer wajib memuat label prototipe dan
  “bukan katalog resmi”.
- `data/products.json`: 24 produk Emina (pembersih, micellar water, pelembap, tabir surya). Jangan
  menambah produk yang tidak bisa diverifikasi dari situs resmi. Kategori toner/serum/masker belum
  dimasukkan karena listing resmi belum terverifikasi.
- `data/quiz-questions.json`: 5 pertanyaan (jenis kulit, keluhan, kebutuhan, sensitivitas, tekstur).
- `data/recommendation-rules.json`: 4 aturan prioritas bawaan (admin dapat mengubah lewat UI).
- `data/eval_profiles.json`: berkas lama berisi 60 profil dan **tidak dipakai** skrip evaluasi saat
  ini. `npm run eval` membangkitkan **20 profil** (5 jenis kulit × 4 kebutuhan); label relevan =
  produk yang cocok jenis kulit **dan** kebutuhan. Aturan lengkap: `docs/DESIGN.md` §8.5.
- Skor memakai aturan berbobot: jenis kulit 2, keluhan 3 per kecocokan (maks. 3), kebutuhan 3,
  sensitivitas tinggi 2 (produk bebas parfum), tekstur 1, ditambah bonus aturan admin 0–5 per aturan
  dengan total maks. 6. Bonus tidak boleh melewati filter jenis kulit. Bobot dibaca dari
  `quiz_questions.weight` dan dapat diubah admin. Jangan menyetel bobot memakai data uji; jika
  diubah, catat jujur di `AGENT_LOG.md` dan `PENGUJIAN.md` bahwa data uji sudah “terlihat”.
- Hasil evaluasi hanya boleh ditulis setelah `npm run eval` benar-benar dijalankan dan outputnya
  ditempel apa adanya (boleh diringkas tabelnya, angkanya tidak boleh diubah).

---

## 7. Aturan Git

- Inisialisasi Git di `loreal-skinmatch/` sebelum menulis kode fitur pertama.
- Commit kecil per langkah/fitur. Format pesan (Conventional Commits, Bahasa Indonesia):
  `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`, `test: ...`, `refactor: ...`.
- **Dilarang** memalsukan tanggal/waktu commit (`GIT_AUTHOR_DATE`, `--date`, dsb.).
- Jangan commit `node_modules/`, `.next/`, `.env.local`, atau file berisi rahasia.
- Setiap selesai fitur: `git add` file terkait → commit → tampilkan `git log --oneline` singkat.
- Jika belum ada remote GitHub, tetap commit lokal; remote ditambahkan saat mahasiswa siap.

---

## 8. `docs/AGENT_LOG.md`

Format tiap entri:

```markdown
## [Tanggal] Tahap/Fitur — Judul singkat
- **Prompt mahasiswa:** (kutipan/ringkasan jujur)
- **Yang dikerjakan:** ...
- **Hasil / bukti:** perintah + ringkasan output nyata
- **Error:** ... (atau "tidak ada")
- **Perbaikan:** ...
- **File:** ...
```

Dicatat setelah setiap langkah/fitur (bukan ditulis ulang di akhir).

---

## 9. Perintah Penting

```powershell
# Alat portable hasil Tahap 3 (folder sementara — bisa hilang jika %TEMP% dibersihkan):
#   %TEMP%\opencode\tools\node\node-v26.15.1-win-x64   (node.exe, npm.cmd, npx.cmd)
#   %TEMP%\opencode\tools\git\cmd                      (git.exe)
#   %TEMP%\opencode\tools\pg\bin                        (initdb.exe, pg_ctl.exe, postgres.exe)
# Contoh memakai alat portable di sesi PowerShell baru:
$t = "$env:TEMP\opencode\tools"
$env:Path = "$t\node\node-v26.15.1-win-x64;$t\git\cmd;$env:Path"

# Menyalakan PostgreSQL lokal (PGDATA sudah di-init sebelumnya di $t\pgdata, port 55432)
& "$t\pg\bin\pg_ctl.exe" -D "$t\pgdata" -o "-p 55432 -c listen_addresses=127.0.0.1" -l "$t\pg.log" start

# Alternatif permanen (butuh internet & hak pasang): winget install OpenJS.NodeJS.LTS ; winget install Git.Git

# dari folder loreal-skinmatch
npm install
npm run dev                 # http://localhost:3000
npm run build               # uji build produksi
npm run start               # jalankan hasil build (produksi lokal)
npm run lint                # ESLint
npm run typecheck           # tsc --noEmit
npm run eval                # evaluasi recommender vs baseline
npm run db:init             # node --env-file=.env.local scripts/init-db.mjs (tabel + seed)
npm run db:products         # node --env-file=.env.local scripts/sync-products.mjs (upsert produk)
```

`package.json` scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `eval`, `db:init`,
`db:migrate`, `db:products`.

Harapan `npm run eval` (angka aktual saat ini; jalankan ulang untuk memverifikasi):

```text
Model (rule-based) precision@3 = 0.967 recall@3 = 0.445 hard-filter pass = 100.0%
Baseline (populer) precision@3 = 0.400 recall@3 = 0.174
Fallback: 0 dari 20 profil
```

---

## 10. Urutan Tahap 3 dan Kriteria Selesai Tiap Langkah

| # | Langkah | Kriteria selesai (harus dibuktikan dengan perintah + output) |
|---|---|---|
| 3.1 | Setup project & Git | Node/npm/git terpasang; Next.js + Tailwind jalan; `.gitignore`; `git init`; commit awal; `npm run dev` bisa dibuka |
| 3.2 | Database & data | `db/schema.sql`; `scripts/init-db.mjs` sukses membuat 8 tabel + seed 24 produk Emina + akun demo + 5 pertanyaan + 4 aturan; query verifikasi ditampilkan |
| 3.3 | Login & role | Register/login/logout/me jalan; password hash; cookie HttpOnly; halaman terlindungi redirect; API admin menolak non-admin (403) |
| 3.4 | CRUD produk (admin) | Tambah/ubah/nonaktifkan/hapus produk lewat UI admin; validasi 422 tampil; pengguna biasa ditolak |
| 3.5 | Alur bisnis utama (kuesioner + AI + hasil) | Submit kuesioner → 3 rekomendasi tersimpan → halaman hasil; riwayat & detail; data milik orang lain ditolak |
| 3.6 | Riwayat & detail hasil | Hasil tersimpan per pengguna; detail bisa dibuka kembali; data milik orang lain ditolak (403/404) |
| 3.7 | Dashboard admin | Statistik dari DB nyata (bukan angka tetap) |
| 3.8 | UI/UX | Responsif 360px & desktop; loading; pesan error; empty state; disclaimer; label data prototipe |
| 3.9 | Evaluasi AI (`npm run eval`) + `docs/PENGUJIAN.md` | Output evaluasi nyata vs baseline pada 20 profil; tabel black-box lengkap |
| 3.10 | Deploy | Build produksi sukses; URL publik berfungsi (bila akun siap); catat langkah di README |

> Catatan: fitur rating 1–5 sudah **dihapus** dari UI/API. Tabel `feedback` hanya tersisa di skema
> database dan tidak dipakai.

(Deploy dan dokumen akhir dijadwalkan di `docs/RENCANA.md`.)

---

## 11. Wajib Dilaporkan Setelah Tiap Fitur/Langkah

1. File yang dibuat/diubah (path + fungsi singkat).
2. Alur kode (dari tombol/form di browser sampai database, dalam bahasa sederhana).
3. Perintah yang dijalankan + **output nyata** (diringkas bila panjang).
4. **3 pertanyaan dosen** yang mungkin muncul + **jawaban** singkat dan benar.
5. Status commit (hash & pesan).
6. Lalu **BERHENTI** dan tunggu "LANJUT".

---

## 12. Fakta Lingkungan (diperbarui Tahap 3)

- OS Windows, shell PowerShell; folder kerja `C:\Users\natis\OneDrive\Documents\Default Project`
  (folder ini ada di OneDrive — `node_modules` ikut tersinkron; untuk kesederhanaan proyek tetap di sini).
- **Terpasang (portable, di `%TEMP%\opencode\tools`):** Node.js v26.15.1 + npm, Git/MinGit 2.56.1,
  PostgreSQL 18.7 (`pgdata` di `$env:TEMP\opencode\tools\pgdata`, port `55432`, user `postgres`,
  auth `trust`, tanpa password). Java 17 juga ada. Python tidak terpasang.
- `%TEMP%` bisa dibersihkan OS → jika alat hilang, pasang ulang (winget/zip) atau pakai Neon gratis.
- Internet tersedia, tetapi sempat tidak stabil (gagal resolve `api.github.com`); gunakan `curl.exe`
  dan coba ulang bila perlu.
- **Akun Neon/GitHub/Vercel belum ada** → deploy (langkah 3.10) belum bisa dikerjakan.
- Di folder induk ada proyek lain (NestlAc Smart Expiry) — **jangan diubah/dihapus**.
