# PANDUAN DEPLOY — Emina × SkinMatch

Panduan ini dipakai untuk langkah **3.10 Deploy** (Vercel + Neon + GitHub). Hanya bagian yang
memang bisa dijalankan yang ditulis; tidak ada langkah yang diklaim sudah berhasil sebelum dicoba.
**Status saat dokumen ini diperbarui: deploy belum dilakukan** (menunggu akun Neon/GitHub/Vercel).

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
| Push ditolak `Authentication failed` | token salah/kedaluwarsa | Buat PAT baru dengan scope `repo` |
| Build lokal sukses, Vercel gagal | versi Node/env berbeda | Set Node 20+ di Vercel; cek log build lengkap |

---

## 6. Setelah Deploy Berhasil

1. Salin URL publik ke `README.md` (bagian atas) dan `docs/AGENT_LOG.md`.
2. Catat hasil smoke test (11 langkah) di `docs/AGENT_LOG.md` + `docs/PENGUJIAN.md`.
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

- [ ] Akun Neon, GitHub, Vercel siap.
- [ ] Database Neon berisi 8 tabel, 24 produk Emina, 2 akun demo, 5 pertanyaan, dan 4 aturan.
- [ ] Repo GitHub berisi seluruh commit, tanpa `.env`/rahasia.
- [ ] Vercel deploy sukses dengan 4 environment variable.
- [ ] 11 langkah smoke test lulus.
- [ ] URL publik dicatat di README & AGENT_LOG.
- [ ] `.env.deploy.local` dihapus dari komputer.
