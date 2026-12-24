# RENCANA KERJA — SkinMatch L'Oréal (Sisa Waktu 1 Hari)

| Item | Isi |
|---|---|
| Tanggal rencana | 2026-12-24 |
| Asumsi waktu | 1 hari efektif ± 9 jam kerja + 1 jam buffer |
| Prinsip | Selesaikan **P0 dulu** → deploy → P1 → P2 → dokumen |
| Status | Tahap 3 (implementasi & uji lokal) selesai; deploy menunggu akun. |

> Semua durasi adalah **ESTIMASI**. Jika waktu mepet, ikuti aturan prioritas di §4.
> Setiap langkah di Tahap 3 dikerjakan **satu per satu** dan berhenti menunggu "LANJUT".

---

## 1. Prioritas Fitur

| Prioritas | Fitur | Alasan |
|---|---|---|
| **P0 (wajib selesai)** | Setup & Git, DB + seed, register/login/logout + proteksi role, CRUD produk admin, kuesioner + rekomendasi AI + simpan hasil, halaman hasil, evaluasi AI, deploy | Inti alur bisnis, dinilai besar (fungsionalitas 25%, fitur AI 15%) |
| **P1 (penting)** | Riwayat, feedback rating, dashboard admin, katalog publik, empty/error state, UI responsif, laporan & slide | Melengkapi alur end-to-end + nilai tambah demo |
| **P2 (kalau ada waktu)** | Filter katalog, animasi halus, ilustrasi tambahan, validasi pengguna nyata 3–5 orang | Bonus kecil; jangan sampai menunda deploy/dokumen |

Jika waktu tersisa < 3 jam dan P0 belum selesai: **lewati P2 dan P1 yang belum jalan**, fokus
P0 → deploy → dokumen minimal (laporan 5 halaman + screenshot + slide).

---

## 2. Milestone Harian

| # | Milestone | Durasi | Output / bukti | Commit |
|---|---|---|---|---|
| **M0** | Cek alat & akun | 20' | Node LTS + Git terpasang; akun Neon siap (atau ditunda); `node -v`, `git --version` | – |
| **M1** | Setup proyek & Git | 30' | `loreal-skinmatch/` Next.js + Tailwind; `.gitignore`; `README.md` kerangka; `git init`; halaman awal tampil di `localhost:3000` | `chore: setup project nextjs` |
| **M2** | Database & data dummy | 40' | `db/schema.sql`, `data/products.json` (24 produk), `scripts/init-db.mjs`, seed 1 admin + 1 user demo; query verifikasi (5 tabel, 24 produk, 2 user) | `feat: skema database dan seed data dummy` |
| **M3** | Auth & role | 50' | `/register`, `/login`, API auth, cookie HttpOnly, hash bcrypt, halaman `/quiz` & `/admin` terproteksi, uji 401/403 | `feat: autentikasi dan pembatasan role` |
| **M4** | CRUD produk admin | 50' | Halaman `/admin/produk`: tabel, tambah, ubah, nonaktifkan, hapus; validasi 422; non-admin ditolak | `feat: crud produk untuk admin` |
| **M5** | Kuesioner + AI + hasil | 70' | `src/lib/recommender.ts`; `POST /api/assessments`; `/quiz`; `/hasil/[id]`; 3 rekomendasi + skor + alasan + disclaimer | `feat: kuesioner dan rekomendasi produk berbasis cosine similarity` |
| **M6** | Riwayat + feedback | 35' | `/riwayat`; `GET /api/assessments/[id]`; rating bintang 1–5 (upsert); cek akses milik orang lain (403) | `feat: riwayat kuesioner dan rating rekomendasi` |
| **M7** | Dashboard admin | 35' | `/admin`: total pengguna, assessment, feedback, top 5 produk direkomendasikan, rata-rata rating, sebaran jenis kulit (dari DB) | `feat: dashboard statistik admin` |
| **M8** | UI/UX polish | 40' | Responsif 360px & desktop, loading, error, empty state, navbar per role, footer disclaimer & label data dummy, warna/kartu rapi | `style: perapian tampilan dan state` |
| **M9** | Evaluasi AI + pengujian | 55' | `data/eval_profiles.json` (60 profil); `npm run eval` → precision@3/recall@3 vs baseline; `docs/PENGUJIAN.md` (black-box + evaluasi + bug diperbaiki) | `test: evaluasi recommender dan dokumen pengujian` |
| **M10** | Build & deploy | 45' | `npm run build` sukses; push GitHub; deploy Vercel + Neon production; `.env` di Vercel; smoke test URL publik; README final | `docs: instruksi deploy dan akun demo` |
| **M11** | Laporan & lampiran | 60' | `docs/LAPORAN.md` (5 hal. inti), `docs/SCREENSHOT.md` (daftar 10 halaman), `docs/SLIDE.md` (isi slide + demo 7 menit + 20 tanya jawab); mahasiswa ambil screenshot | `docs: laporan, daftar screenshot, dan slide` |
| **M12** | Presentasi & latihan | 30' | Latihan demo 7 menit + jawab pertanyaan; `AGENT_LOG.md` lengkap; cek akhir repo (tidak ada `.env`, tidak ada data asli) | `docs: finalisasi log agent` |
| | **Total inti** | **≈ 9 jam** | | |

**Buffer 1 jam** dipakai untuk: kegagalan instalasi, bug sulit, kuota Neon/Vercel, atau
perbaikan presentasi.

---

## 3. Urutan Pengerjaan & Titik Berhenti (Gate)

Setiap gate = agen **berhenti** dan menunggu mahasiswa mengetik **"LANJUT"**.

```text
M0/M1  -> LANJUT -> M2 -> LANJUT -> M3 -> LANJUT -> M4 -> LANJUT -> M5 -> LANJUT
-> M6 -> LANJUT -> M7 -> LANJUT -> M8 -> LANJUT -> M9 -> LANJUT -> M10 -> LANJUT -> M11 -> LANJUT -> M12
```

Boleh digabung bila mahasiswa menulis "LANJUT" dengan permintaan eksplisit, tetapi agen
tetap melaporkan hasil per langkah (file, alur, output nyata, 3 tanya jawab) dan commit terpisah.
Pada setiap gate, mahasiswa sebaiknya cepat meninjau: buka aplikasi, cek fitur, lalu ketik "LANJUT".

---

## 4. Peta Luaran → Rubrik

| Luaran | Komponen rubrik yang dilayani | Milestone |
|---|---|---|
| `docs/PRD.md`, `docs/DESIGN.md` | Analisis masalah (15%), kebutuhan & perancangan (15%) | Selesai Tahap 2 |
| Repo Git dengan commit bertahap | Pemanfaatan coding agent (10%) | M1–M11 |
| Aplikasi jalan: kuesioner, AI, hasil, riwayat, feedback, admin CRUD | Fungsionalitas (25%) | M3–M6 |
| `recommender.ts` + `eval` vs baseline | Fitur AI (15%) | M5, M9 |
| `AGENT_LOG.md`, `AGENTS.md` | Pemanfaatan coding agent (10%) | setiap gate |
| KPI di `LAPORAN.md` §Dampak | Dampak bisnis & KPI (10%) | M11 |
| `SLIDE.md` + demo | Presentasi & demo (10%) | M11–M12 |
| Deploy Vercel + UI rapi + (opsional) uji pengguna | Nilai tambah (+5) | M8, M10, P2 |
| `README.md`, `.env.example`, `.gitignore` | Syarat teknis & keamanan | M1, M10 |

---

## 5. Kebutuhan Akun & Hal yang Harus Disiapkan Mahasiswa

| Kebutuhan | Gratis? | Kapan | Catatan |
|---|---|---|---|
| Node.js LTS + Git | Ya | M0–M1 | Dipasang agen via `winget`/zip; mahasiswa cukup izinkan |
| Akun **Neon** (Postgres) | Ya | Sebelum M2 | Mahasiswa login di browser, buat project, salin connection string ke `.env.local` **tanpa dibagikan di chat** |
| Akun **GitHub/GitLab** | Ya | M10 (boleh lebih awal) | Untuk push repo & syarat tugas |
| Akun **Vercel** | Ya | M10 | Hubungkan repo GitHub, set environment `DATABASE_URL` + `SESSION_SECRET` |
| Akun **Vercel** / Neon kuota | Berubah-ubah | M10 | **Dicek ulang saat deploy**; jika gagal, demo lokal + README tetap sah, nilai tambah deploy hangus |

> **Catatan Tahap 3:** saat pengembangan lokal dipakai PostgreSQL portable di port `55432`
> (tanpa akun cloud). Akun Neon/GitHub/Vercel tetap diperlukan untuk langkah deploy M10.

> **Alternatif jika Neon tidak bisa dibuat:** pakai Postgres gratis lain yang kompatibel
> (mis. Supabase connection string) — tetap satu driver SQL yang sama; catat di `AGENT_LOG.md`.
> Jangan pindah framework tanpa persetujuan.

---

## 6. Risiko Jadwal & Mitigasi

| Risiko | Tanda | Mitigasi cepat |
|---|---|---|
| Instalasi Node/Git gagal | `winget` error / butuh admin | Unduh zip portable Node LTS + MinGit, ekstrak ke folder user, pakai path lengkap; catat di log |
| Akun Neon/Vercel terkendala (verifikasi, kuota) | Tidak bisa buat project | Tunda deploy ke M10; tetap lokal; lapor jujur di laporan; alternatif Supabase/cloud Postgres gratis |
| Bug menyita waktu | 1 fitur > 2x estimasi | Timebox 20 menit; catat error; sederhanakan fitur; jangan merusak fitur yang sudah lulus |
| Build Vercel gagal | error di log build | Perbaiki lokal dengan `npm run build` dulu; cek env `DATABASE_URL` & `SESSION_SECRET`; cek region DB |
| Data dummy tidak mencakup kombinasi kuesioner | `no_candidate` terlalu sering | Saat M2 pastikan tiap jenis kulit punya produk aktif di semua level budget; cek dengan skrip/query |
| Evaluasi AI di bawah target | precision@3 < 0,80 | Analisis kasus salah, perbaiki kualitas data/label/vektor **sebelum** melihat test (atau catat jujur sebagai validasi), laporkan apa adanya |
| Waktu habis sebelum laporan | sisa < 2 jam | Deploy dulu (30'), lalu laporan inti 5 halaman + screenshot + slide; P2 dibatalkan |
| OneDrive mengunci file `node_modules`/build | `npm install`/build error aneh | Hentikan OneDrive sementara untuk folder ini atau laporkan; jangan hapus file proyek lain |

---

## 7. Definisi Selesai (Definition of Done) Harian

- [ ] Aplikasi berjalan lokal (`npm run dev`) dan `npm run build` sukses.
- [ ] Semua fitur P0 & P1 diuji black-box, hasil dicatat di `docs/PENGUJIAN.md`.
- [ ] `npm run eval` menghasilkan angka nyata vs baseline dan ditempel.
- [ ] Repo GitHub berisi kode + riwayat commit; tidak ada `.env.local`/rahasia.
- [ ] Aplikasi bisa diakses online lewat URL Vercel (target) + 2 akun demo di README.
- [ ] `docs/LAPORAN.md` (5 halaman inti), `docs/SCREENSHOT.md`, `docs/SLIDE.md` selesai.
- [ ] `docs/AGENT_LOG.md` lengkap; mahasiswa bisa menjelaskan alur kode utama.
