# RENCANA & STATUS KERJA — Emina × SkinMatch

| Item | Isi |
|---|---|
| Tanggal pembaruan | 2026-12-25 |
| Prinsip | Selesaikan alur inti → uji → dokumentasi → deploy |
| Status | Implementasi, pengujian lokal, dan dokumentasi **selesai**; **deploy menunggu akun** (Neon/GitHub/Vercel) |
| Katalog | 24 produk Emina (pembersih, micellar water, pelembap, tabir surya) |
| Kuesioner | 5 pertanyaan (jenis kulit, keluhan, kebutuhan, sensitivitas, tekstur) |
| Evaluasi | precision@3 **0.967** vs baseline **0.400** pada 20 profil uji |

> Catatan: proyek semula direncanakan memakai katalog L'Oréal. Setelah evaluasi desain, proyek
> dibangun ulang menjadi **Emina × SkinMatch** dengan data produk resmi Emina. Dokumen ini sudah
> disesuaikan; riwayat keputusan lama tetap ada di `docs/AGENT_LOG.md`.

---

## 1. Prioritas Fitur

| Prioritas | Fitur | Status |
|---|---|---|
| **P0 (wajib)** | Setup & Git, DB + seed, register/login/logout + proteksi role, CRUD produk admin, kuesioner + rekomendasi AI + simpan hasil, halaman hasil, evaluasi AI | ✅ Selesai |
| **P1 (penting)** | Riwayat & detail hasil, dashboard admin, katalog publik, empty/error state, UI responsif, laporan & slide | ✅ Selesai |
| **P2 (tambahan)** | Filter katalog, desain Emina, 12 produk tambahan, screenshot otomatis | ✅ Selesai |
| **P3 (personalization)** | Pertanyaan sensitivitas, alasan per produk, rutinitas pagi/malam, riwayat detail, perbandingan, aturan rekomendasi admin | ✅ Selesai |
| **Deploy** | Neon + GitHub + Vercel, smoke test URL publik | ⏳ Menunggu akun |

Fitur **rating 1–5 dihapus** dari UI/API; tabel `feedback` hanya tersisa di skema.

---

## 2. Milestone & Status

| # | Milestone | Output / bukti | Status |
|---|---|---|---|
| **M0** | Cek alat & akun | Node.js v26.15.1, Git 2.56.1, PostgreSQL 18.7 portable | ✅ |
| **M1** | Setup proyek & Git | `loreal-skinmatch/` Next.js + Tailwind, `.gitignore`, repo lokal | ✅ |
| **M2** | Database & seed | `db/schema.sql` (8 tabel), `init-db.mjs`, 24 produk, 2 akun demo, 5 pertanyaan, 4 aturan | ✅ |
| **M3** | Auth & role | Register/login/logout/me, bcrypt, cookie HttpOnly, uji 401/403 | ✅ |
| **M4** | CRUD produk admin | Tabel, tambah/ubah/nonaktifkan/hapus, unggah gambar/URL, validasi 422 | ✅ |
| **M5** | Kuesioner + AI + hasil | `recommender.ts` (aturan berbobot), `POST /api/assessments`, `/kuesioner`, `/hasil/[id]` | ✅ |
| **M6** | Riwayat & detail | `/riwayat`, `GET /api/assessments/[id]`, cek kepemilikan | ✅ |
| **M7** | Dashboard admin | Statistik dari DB, aktivitas 7 hari, top produk | ✅ |
| **M8** | UI/UX | Desain “playful beauty editorial” Emina, responsif, loading/error/empty, konfirmasi hapus | ✅ |
| **M9** | Evaluasi AI + pengujian | `npm run eval` (20 profil), `docs/PENGUJIAN.md` black-box lengkap | ✅ |
| **M10** | Build & deploy | `npm run build` sukses; deploy Vercel + Neon | ⏳ build ✅, deploy ⏳ |
| **M11** | Laporan & lampiran | `LAPORAN.md`, `PRD.md`, `DESIGN.md`, `SCREENSHOT.md`, `SLIDE.md`, `DEPLOY.md`, **18 screenshot** | ✅ |
| **M12** | Presentasi & latihan | Latihan demo 7 menit, jawab 20 pertanyaan, cek akhir repo | ⏳ |
| **M13** | Personalization | Sensitivitas, alasan, rutinitas, riwayat detail, perbandingan, aturan admin | ✅ |

---

## 3. Urutan yang Sudah Dijalankan

```text
M0/M1 ✅ -> M2 ✅ -> M3 ✅ -> M4 ✅ -> M5 ✅ -> M6 ✅ -> M7 ✅ -> M8 ✅ -> M9 ✅
-> redesign Emina + 24 produk ✅ -> build & uji ✅ -> dokumentasi ✅
-> 7 fitur personalization ✅ -> pengujian ulang & screenshot 18 file ✅ -> deploy ⏳ -> presentasi ⏳
```

Setiap langkah dilaporkan dan di-commit terpisah. Riwayat lengkap ada di `docs/AGENT_LOG.md`.

---

## 4. Peta Luaran → Rubrik

| Luaran | Komponen rubrik | Status |
|---|---|---|
| `docs/PRD.md`, `docs/DESIGN.md`, `docs/LAPORAN.md` | Analisis masalah & perancangan | ✅ |
| Repo Git dengan commit bertahap | Pemanfaatan coding agent | ✅ |
| Aplikasi: katalog, kuesioner, AI, hasil, rutinitas, riwayat, perbandingan, admin CRUD & aturan | Fungsionalitas | ✅ |
| `recommender.ts` + `npm run eval` vs baseline | Fitur AI | ✅ |
| `AGENT_LOG.md`, `AGENTS.md` | Pemanfaatan coding agent | ✅ |
| KPI di `LAPORAN.md` | Dampak bisnis & KPI | ✅ |
| `SLIDE.md` + demo | Presentasi & demo | ✅ dokumen, ⏳ latihan |
| Deploy Vercel + UI rapi | Nilai tambah | ⏳ deploy |
| `README.md`, `.env.example`, `.gitignore` | Syarat teknis & keamanan | ✅ |

---

## 5. Yang Masih Dibutuhkan Mahasiswa

| Kebutuhan | Gratis? | Kapan | Catatan |
|---|---|---|---|
| Akun **Neon** (Postgres) | Ya | Sebelum deploy | Buat project, salin connection string ke `.env.local` **tanpa dibagikan di chat** |
| Akun **GitHub** | Ya | Sebelum deploy | Untuk push repo & syarat tugas |
| Akun **Vercel** | Ya | Deploy | Hubungkan repo, set `DATABASE_URL`, `DATABASE_SSL`, `SESSION_SECRET`, `COOKIE_SECURE` |
| Latihan presentasi | – | Sebelum sidang | Demo 7 menit + 20 tanya jawab di `docs/SLIDE.md` |

Panduan langkah demi langkah: `docs/DEPLOY.md`.

---

## 6. Risiko Tersisa & Mitigasi

| Risiko | Tanda | Mitigasi |
|---|---|---|
| Katalog belum lengkap | Toner/serum/masker belum ada | Tambah hanya setelah data resmi terverifikasi; gunakan `npm run db:products` |
| Atribut katalog hasil kurasi | Rekomendasi bisa dinilai kurang tepat | Tandai sebagai data olahan; admin dapat memperbarui |
| Upload gambar di Vercel hilang | File tidak bertahan setelah redeploy | Gunakan URL gambar / object storage; packshot `public/products` aman |
| Evaluasi internal | Belum mengukur kepuasan nyata | Pilot 20–30 responden; catat sebagai keterbatasan |
| Akun cloud terkendala | Tidak bisa deploy | Demo lokal + screenshot tetap sah; catat jujur di laporan |

---

## 7. Definisi Selesai

- [x] Aplikasi berjalan lokal dan `npm run build` sukses.
- [x] Fitur P0 & P1 diuji black-box; hasil di `docs/PENGUJIAN.md`.
- [x] `npm run eval` menghasilkan angka nyata vs baseline (0.967 / 0.445 vs 0.400 / 0.174).
- [x] Dokumentasi laporan, PRD, DESIGN, screenshot, slide, dan deploy diperbarui ke versi Emina.
- [x] **18 screenshot** tersedia di `docs/screenshots/` (desktop + mobile).
- [x] Fitur personalization (sensitivitas, alasan, rutinitas, riwayat, perbandingan, aturan admin) diuji.
- [ ] Deploy online + URL publik dicatat di README.
- [ ] Latihan presentasi & demo 7 menit.
- [ ] `AGENT_LOG.md` final setelah deploy.
