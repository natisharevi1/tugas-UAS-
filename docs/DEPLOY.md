# PANDUAN DEPLOY — Emina × SkinMatch

Panduan ini dipakai untuk langkah **3.10 Deploy** (Vercel + Neon + GitHub). Hanya bagian yang
memang bisa dijalankan yang ditulis; tidak ada langkah yang diklaim sudah berhasil sebelum dicoba.
**Status saat dokumen ini diperbarui: deploy online SUDAH dilakukan** pada 25 Desember 2026 —
aplikasi live di <https://uas-natisha.vercel.app> (Vercel + Neon) dan uji asap 9/9 lolos (§4.1).
Alur database kosong → `init-db` → aplikasi juga disimulasikan lokal dan lulus (§1.1).

> **Aturan keamanan:** jangan menempelkan connection string, token GitHub, atau `SESSION_SECRET`
> ke chat/commit. Nilai rahasia diisi langsung di terminal atau dashboard Vercel.

## 0. Yang Perlu Disiapkan

| Kebutuhan | Gratis? | Keterangan |
|---|---|---|
| Akun GitHub | Ya | Untuk repo & sumber deploy |
| Akun Neon | Ya | PostgreSQL cloud (free tier) |
| Akun Vercel | Ya | Hosting Next.js (Hobby/free) |
| Node.js + Git lokal | Sudah ada | Portable di `%TEMP%\opencode\tools` |

Perkiraan waktu: 20–30 menit. Lakukan berurutan: **Neon → GitHub → Vercel → uji**.

### 0.1 Pemeriksaan pra-deploy (dijalankan 25 Desember 2026)

Semua diperiksa pada repo lokal, bukan diklaim:

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| Build tidak membutuhkan database | `DATABASE_URL` diarahkan ke alamat mati, lalu `npm run build` | **Sukses** (`exit 0`); rute API tercatat `ƒ (Dynamic)`, halaman publik `○ (Static)` — build Vercel tidak gagal saat DB belum siap |
| Lockfile ikut ter-commit | `git ls-files package-lock.json` | Ada, sehingga Vercel memakai versi dependency yang sama |
| Nama environment variable cocok | pencarian `process.env.*` di `src/` & `scripts/` | Hanya `DATABASE_URL`, `DATABASE_SSL`, `SESSION_SECRET`, `COOKIE_SECURE`, `NODE_ENV` — keempat yang wajib sudah ada di tabel §3 |
| Cookie sesi di HTTPS | `src/lib/auth.ts` | `Secure` mengikuti `COOKIE_SECURE`; `HttpOnly` + `SameSite=Lax` selalu aktif |
| Rahasia tidak ikut repo | `git ls-files` | Hanya `.env.example`; `.env*` lain diabaikan `.gitignore` |
| Skrip uji asap tersedia | `npm run smoke` | 9 pemeriksaan (lihat §4.1) |

Batasan yang tetap berlaku: unggah gambar ke filesystem tidak permanen di Vercel (§3), dan kategori
toner/serum/masker belum tersedia.

---

## 1. Neon (Database Cloud)

1. Buka <https://neon.tech> → **Sign up** (bisa memakai akun GitHub/Google).
2. **Create project**:
   - Name: `eminaskinmatch`
   - Region: pilih yang terdekat (mis. Singapore/Frankfurt).
   - Postgres version: gunakan default.
3. Buka **Dashboard → Connect** → salin **connection string** (pilih *Pooled connection*).
   Bentuknya seperti:
   ```text
   postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require
   ```
4. **Isi database Neon** dari komputer lokal. Simpan connection string di file sementara
   `.env.deploy.local` (sudah tercakup `.gitignore` karena `.env*`):
   ```dotenv
   DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
   DATABASE_SSL=true
   ```
   Lalu jalankan dari folder proyek:
   ```powershell
   node --env-file=.env.deploy.local scripts/init-db.mjs
   ```
   Harus muncul (angka mengikuti data saat ini):
   ```text
   [ok] 21 perintah SQL dijalankan (tabel dibuat ulang).
   [ok] 2 akun demo dibuat: admin@skinmatch.demo, user@skinmatch.demo
   [ok] 24 produk Emina dimasukkan.
   [ok] 5 pertanyaan kuesioner dimasukkan.
   [ok] 4 contoh aturan rekomendasi dimasukkan.
   [ok] 3 contoh riwayat kuesioner dummy dimasukkan.
   [verifikasi] produk : 24, pengguna : 2, pertanyaan : 5, kuesioner : 3
   ```
   `init-db` bersifat **destruktif** (menghapus lalu membuat ulang tabel). Untuk memperbarui
   katalog tanpa menghapus pengguna/riwayat, gunakan:
   ```powershell
   node --env-file=.env.deploy.local scripts/sync-products.mjs
   ```
5. **Hapus** `.env.deploy.local` setelah selesai (atau biarkan, tetapi jangan pernah di-commit):
   ```powershell
   Remove-Item .env.deploy.local
   ```

> Jika koneksi pooled gagal saat membuat tabel, ulangi memakai **direct connection** (tanpa
> `-pooler`) khusus untuk `init-db`, lalu pakai pooled untuk aplikasi.

### 1.1 Simulasi database kosong (sudah dicoba lokal, 25 Des 2026)

Sebelum memakai Neon, alur "database baru → init-db → aplikasi jalan" diuji lokal memakai
database PostgreSQL sementara (`skinmatch_deploy_check`) agar data demo tidak tersentuh.
Hasil nyata:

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

Server produksi (`next start -p 3101`) lalu dijalankan dengan `DATABASE_URL` ke database kosong
tersebut. Hasil uji API:

| Uji | Hasil |
|---|---|
| `GET /` | 200 |
| `GET /api/products` | 24 produk |
| `GET /api/quiz-questions` | 5 pertanyaan |
| Tamu `GET /api/assessments` | 401 |
| Tamu `GET /api/admin/dashboard` | 401 |
| Register pengguna baru | 201, cookie `sm_session` terpasang, role `user` |
| Submit kuesioner | 201, 3 rekomendasi, mode `rule_match` |
| Detail hasil sendiri | 200, 3 item, 2 alasan/produk, rutinitas `morning`/`night` |
| Riwayat pengguna baru | 1 hasil |
| Login admin demo | 200 |
| Dashboard admin | 24 produk, 3 pengguna, 4 kuesioner, 12 rekomendasi |
| Admin submit kuesioner | 403 dengan pesan "Admin tidak mengisi kuesioner..." |

Database sementara dihapus setelah uji. Artinya yang tersisa saat deploy hanyalah mengisi
connection string Neon — tidak ada perubahan kode yang dibutuhkan.

---

## 2. GitHub (Repo & Riwayat Commit)

1. Buka <https://github.com/new>.
2. Nama repo: `emina-skinmatch` (bebas). **Jangan** centang “Add a README” / `.gitignore` /
   license agar repo kosong.
3. Pilih **Public** (agar dosen bisa membuka tanpa diundang) atau **Private** (undang dosen).
4. Klik **Create repository**, lalu salin URL HTTPS-nya.
5. Dari folder proyek:
   ```powershell
   git remote add origin https://github.com/USERNAME/emina-skinmatch.git
   git push -u origin main
   ```
6. **Autentikasi push:** MinGit tidak menyertakan Git Credential Manager. Buat
   **Personal Access Token (classic)**:
   - GitHub → foto profil → **Settings** → **Developer settings** →
     **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**.
   - Scope: centang **repo**. Masa berlaku: 7–30 hari.
   - Saat `git push` meminta *Username*: isi username GitHub; *Password*: tempel token.
   - Jangan simpan token di file proyek. Jika token bocor, langsung **Revoke**.

Verifikasi:
```powershell
git status          # harus bersih
git log --oneline   # riwayat commit ikut terlihat
```

---

## 3. Vercel (Hosting)

1. Buka <https://vercel.com> → **Sign up / Log in with GitHub**.
2. **Add New → Project → Import** repo `emina-skinmatch`.
3. Framework Preset: **Next.js** (terdeteksi otomatis). Root Directory: `./`.
   Build & Output Settings: biarkan default (`next build`).
4. **Environment Variables** (Production, Preview, Development — centang semua):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | connection string Neon (pooled, dengan `?sslmode=require`) |
   | `DATABASE_SSL` | `true` |
   | `SESSION_SECRET` | string acak ≥ 32 karakter (lihat cara membuat di bawah) |
   | `COOKIE_SECURE` | `true` |

   Membuat `SESSION_SECRET` (jalankan lokal, salin hasilnya ke Vercel — jangan ke chat):
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
5. Klik **Deploy** dan tunggu build selesai.
6. Buka URL produksi (mis. `https://emina-skinmatch.vercel.app`).

> **Penting soal gambar unggahan:** filesystem Vercel **sementara/read-only** untuk penulisan
> runtime. Unggah gambar lewat `/admin/upload` hanya cocok untuk pengembangan lokal. Di produksi,
> isi produk dengan **URL gambar** (mis. packshot dari situs resmi) atau pindahkan penyimpanan ke
> object storage. Packshot di `public/products/` ikut ter-deploy dan aman dipakai.

> Jika build gagal karena `DATABASE_URL` tidak ditemukan, pastikan variabel dicentang untuk
> **Production** dan lakukan **Redeploy**.

---

## 4. Smoke Test Setelah Deploy

### 4.1 Otomatis (`npm run smoke`)

Skrip `scripts/smoke.mjs` memeriksa hal yang paling sering rusak setelah deploy: halaman utama,
data publik, penolakan tamu, login, data milik pengguna, dan penolakan API admin.

```powershell
npm run smoke -- https://uas-natisha.vercel.app
```

Yang diharapkan (9 pemeriksaan):

```text
OK     Landing /
OK     GET /api/products — 24 produk
OK     GET /api/quiz-questions — 5 pertanyaan aktif
OK     GET /api/assessments tanpa sesi = 401 — status 401
OK     GET /api/admin/dashboard tanpa sesi = 401 — status 401
OK     POST /api/auth/login demo — status 200, cookie ada
OK     GET /api/assessments dengan sesi — 3 hasil, terbaru #1
OK     Halaman /hasil/1 — status 200
OK     GET /api/admin/dashboard sebagai pengguna = 403 — status 403
```

Jumlah hasil bisa berbeda bila database baru di-seed (3 hasil dummy) atau sudah dipakai (data lokal
berisi 10 hasil). Akun demo dapat diganti:
`SMOKE_EMAIL=... SMOKE_PASSWORD=... npm run smoke -- https://...`

### 4.3 Hasil deploy 25 Desember 2026 (nyata)

| Hal | Nilai |
|---|---|
| URL aplikasi | <https://uas-natisha.vercel.app> |
| Repo sumber | <https://github.com/natisharevi1/UAS-Natisha> |
| Commit yang dipakai | `c3385e2` (`main`) |
| Database | Neon, project `skinmatch`, region Singapore, connection pooling aktif |
| Variabel Vercel | `DATABASE_URL`, `DATABASE_SSL=true`, `SESSION_SECRET`, `COOKIE_SECURE=true` (Production) |
| Seed Neon | 8 tabel, 24 produk, 2 akun, 5 pertanyaan, 4 aturan, 3 kuesioner dummy (lewat `node --env-file=.env.deploy.local scripts/init-db.mjs`) |
| Deployment | status **Ready**, lalu `npm run smoke` → **9/9 lolos** |
| Temuan awal | Sebelum variabel diisi, `/api/products` dan `/api/quiz-questions` mengembalikan **500**; setelah diisi dan redeploy, keduanya 200 |

### 4.2 Manual (11 langkah)

Lakukan di URL publik (bukan localhost):

| No | Uji | Harapan |
|---|---|---|
| 1 | Buka `/` | Landing tampil, 24 kartu produk, tanpa error console |
| 2 | Cari & filter kategori/jenis kulit | Hasil menyaring dengan benar |
| 3 | Login `admin@skinmatch.demo` / `admin1234` | Berhasil, menu **Dashboard** muncul |
| 4 | Login `user@skinmatch.demo` / `user1234` | Berhasil, menu **Kuesioner** & **Riwayat** muncul |
| 5 | Isi kuesioner 5 langkah | Diarahkan ke `/hasil/[id]`, 3 produk + kecocokan + alasan + rutinitas |
| 6 | Buka `/riwayat` | Kuesioner tadi muncul, bisa dibuka lagi, dan bisa dibandingkan |
| 7 | `/admin` | Angka sesuai database (bukan angka tetap) |
| 8 | `/admin/produk` → tambah lalu hapus produk uji | Pesan sukses; katalog kembali normal |
| 9 | `/admin/kuesioner` → ubah urutan/teks pertanyaan | Perubahan tampil di kuesioner pengguna |
| 10 | `/admin/aturan` → tambah lalu hapus aturan uji | Perubahan tersimpan; rekomendasi baru memakai aturan |
| 11 | Logout | Kembali ke landing; `/riwayat` menolak (401/redirect) |

Catat hasil nyata (tanggal, URL, langkah yang gagal) di `docs/AGENT_LOG.md`.

---

## 5. Jika Ada Masalah

| Gejala | Penyebab umum | Perbaikan |
|---|---|---|
| Build Vercel gagal: `DATABASE_URL` undefined | env belum diisi untuk Production | Isi env, **Redeploy** |
| API 500 / “relation does not exist” | tabel belum dibuat di Neon | Jalankan `init-db.mjs` dengan `DATABASE_URL` Neon + `DATABASE_SSL=true` |
| API 500 saat koneksi | SSL/connection string salah | Pastikan `?sslmode=require` dan `DATABASE_SSL=true`; coba direct vs pooled |
| Login berhasil tapi sesi hilang | `COOKIE_SECURE`/domain | Di Vercel isi `COOKIE_SECURE=true`; akses lewat HTTPS |
| Halaman admin terbuka untuk user | bug otorisasi | Cek `requireAdmin` di route; jangan hanya menyembunyikan menu |
| Gambar unggahan hilang setelah redeploy | filesystem Vercel sementara | Gunakan URL gambar atau object storage |
| Packshot terlihat kotak abu-abu | optimizer mengubah latar putih | Pastikan komponen `<Image>` memakai `unoptimized` |
| Push ditolak `Authentication failed` | token salah/kedaluwarsa | Buat PAT baru dengan scope `repo`, atau login ulang lewat Git Credential Manager (`git credential-manager github login --device`) |
| Build lokal sukses, Vercel gagal | versi Node/env berbeda | Next.js 16 butuh Node 20.9+; pilih Node 22 (default Vercel) dan cek log build lengkap |

---

## 6. Setelah Deploy Berhasil

1. Salin URL publik ke `README.md` (bagian atas) dan `docs/AGENT_LOG.md`.
2. Catat hasil smoke test otomatis (9 pemeriksaan) dan manual (11 langkah) di `docs/AGENT_LOG.md`
   + `docs/PENGUJIAN.md`.
3. Commit:
   ```powershell
   git add README.md docs/AGENT_LOG.md docs/PENGUJIAN.md
   git commit -m "docs: tambah URL deploy dan hasil smoke test"
   git push
   ```
4. Pastikan repo **tidak** berisi `.env.local`, `.env.deploy.local`, token, atau password asli:
   ```powershell
   git status
   git ls-files | Select-String "\.env"
   ```
   Yang boleh ada hanya `.env.example`.
5. Jika `SESSION_SECRET` pernah bocor (mis. ditempel ke chat), ganti di Vercel lalu **Redeploy**
   (semua sesi lama otomatis tidak valid).

---

## 7. Checklist Deploy

- [x] Akun Neon, GitHub, Vercel siap.
- [x] Database Neon berisi 8 tabel, 24 produk Emina, 2 akun demo, 5 pertanyaan, dan 4 aturan.
- [x] Repo GitHub berisi seluruh commit, tanpa `.env`/rahasia.
- [x] Vercel deploy sukses dengan 4 environment variable.
- [x] `npm run smoke -- https://uas-natisha.vercel.app` melaporkan 9/9 lolos.
- [x] 11 langkah uji manual lulus (rincian di bawah).
- [x] URL publik dicatat di README & AGENT_LOG.
- [x] `.env.deploy.local` tidak ikut ter-commit (tetap di komputer, diabaikan Git).

### 7.1 Hasil uji manual di produksi (26 Desember 2026)

| No | Uji | Hasil nyata |
|---|---|---|
| 1 | Buka `/` | 200; hero, katalog 24 produk, tanpa pesan error |
| 2 | Cari & filter | Katalog menampilkan "24 produk ditampilkan"; filter kategori & jenis kulit berfungsi |
| 3 | Login admin | 200, role `admin`, cookie sesi terpasang |
| 4 | Login pengguna | Berhasil sebagai "Pengguna Demo" |
| 5 | Isi kuesioner 5 langkah | Diarahkan ke `/hasil/4`; 3 kartu rekomendasi + persentase + alasan + ringkasan profil |
| 6 | Buka `/riwayat` | 4 hasil tampil (terbaru di atas); perbandingan #1 vs #4 tampil berdampingan |
| 7 | `/admin` | Angka dari database: 24 produk, 2 pengguna, 4 kuesioner, 12 rekomendasi saat diuji |
| 8 | Tambah/ubah/hapus produk uji | `POST` 201, `PATCH` 200 (harga 25000 → 26000), `DELETE` 200; jumlah produk kembali 24 |
| 9 | Kelola kuesioner | `GET /api/admin/quiz-questions` 200, 5 pertanyaan (urutan tidak diubah di produksi) |
| 10 | Kelola aturan | `GET /api/admin/rules` 200, 4 aturan (tidak diubah di produksi) |
| 11 | Logout / tamu | `GET /api/assessments` tanpa sesi 401; pengguna biasa ke API admin 403 |

Catatan jujur:

- Langkah 8–10 diuji lewat API produksi (handler yang sama dipakai UI admin), bukan klik di UI.
  Langkah 1–2 dan 4–7 diuji langsung di browser pada URL publik.
- Produk uji dan kuesioner uji (#4) sudah dihapus setelah pengujian. Isi database Neon kembali:
  24 produk, 2 pengguna, 5 pertanyaan, 4 aturan, 3 kuesioner, 9 rekomendasi.
- Urutan pertanyaan kuesioner tidak diubah di produksi agar data demo tetap sesuai dokumen.
