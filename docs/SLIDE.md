# SLIDE & SKENARIO DEMO — SkinMatch L'Oréal

Berkas ini berisi kerangka slide (12–14 slide), skrip demo 7 menit, dan 20 tanya jawab yang
mungkin muncul saat presentasi. Angka yang dipakai sudah sesuai hasil nyata (`docs/PENGUJIAN.md`).

---

## 1. Kerangka Slide

### Slide 1 — Judul

- **SkinMatch L'Oréal** — Rekomendasi Skincare Personal Berbasis Kuesioner & Cosine Similarity
- UAS AI dalam Bisnis (Opsi A) — Nama / NIM — 24 Desember 2026
- Label kecil: *Prototipe akademik, data dummy, tidak terafiliasi L'Oréal*

### Slide 2 — Masalah

- Banyak produk lintas merek → pelanggan bingung memilih.
- Informasi kandungan sulit diterjemahkan menjadi keputusan.
- Kebutuhan tiap orang berbeda: jenis kulit, keluhan, sensitivitas, budget, tekstur.
- Dampak (ASUMSI): waktu memilih lama, risiko salah beli, retur, pertanyaan CS berulang.
- Bukti perusahaan peduli personalisasi: ModiFace, Vichy SkinConsultAI, Skin Genius (sumber di laporan).

### Slide 3 — Solusi

- Kuesioner **7 pertanyaan** → **3 rekomendasi** + **skor kemiripan** + **alasan**.
- Kurang dari 2 menit; bisa diulang; riwayat tersimpan.
- Admin mengelola katalog & melihat dashboard.
- AI berjalan lokal (tanpa API berbayar), deterministik, transparan.

### Slide 4 — Pengguna & Alur

- **Tamu:** landing, katalog, daftar/login.
- **Pengguna:** kuesioner, hasil, riwayat, rating.
- **Admin:** dashboard, CRUD produk.
- Alur: login → kuesioner → filter wajib → cosine → top-3 → rating → riwayat.

### Slide 5 — Arsitektur

```text
React (Next.js) → Route Handler API → PostgreSQL
                        ↓
                recommender.ts (cosine)
```

- Next.js 16 full-stack + TypeScript + Tailwind.
- PostgreSQL + driver `postgres` (parameterized query).
- Auth: bcrypt + JWT HS256 di cookie HttpOnly.
- Deploy target: Vercel + Neon (belum dilakukan).

### Slide 6 — Cara Kerja AI

1. **Filter wajib:** aktif, harga ≤ budget, jenis kulit cocok, bebas parfum bila perlu.
2. **Vektor 10 dimensi:** 8 keluhan (bobot 3), bebas alkohol (1,5), tekstur ringan (1).
3. **Cosine similarity berbobot** → urutkan → ambil 3.
4. **Tie-break:** popularitas, lalu id.
5. Tampilkan skor 0–100% + alasan yang bisa dibaca.

### Slide 7 — Transparansi & Mode Hasil

- `cosine` — skor > 0.
- `popular_fallback` — kandidat ada tapi semua skor 0 → urut popularitas + banner.
- `no_candidate` — tidak ada kandidat → hasil kosong + saran (bukan error).
- Alasan diambil dari fakta yang benar-benar cocok, bukan karangan.

### Slide 8 — Demo (placeholder)

- (Sisipkan screenshot `02-hasil-rekomendasi.png` atau demo langsung.)
- Alur yang ditunjukkan: login → kuesioner → hasil → rating → riwayat → admin.

### Slide 9 — Evaluasi AI

| Metode | precision@3 | recall@3 |
|---|---|---|
| Cosine (model) | **0.956** | **0.638** |
| Baseline popularitas | 0.561 | 0.379 |

- 60 profil dummy × 24 produk; hard-filter pass **100%**; fallback **0/60**.
- Target ≥ 0,80 **tercapai**; model > baseline.
- Catatan jujur: label dummy; 8 profil hanya punya 2 produk relevan; belum uji pengguna nyata.

### Slide 10 — Keamanan & Kualitas

- Password bcrypt; cookie HttpOnly + SameSite=Lax; `Secure` di produksi.
- Validasi server → **422**; role/kepemilikan → **401/403**.
- Query parameterized (anti SQL injection); `.env` tidak masuk repo.
- Lint, typecheck, build exit 0; 63 langkah uji black-box lulus.

### Slide 11 — Dampak & KPI

- **Terukur:** precision 0.956; hard-filter 100%; API 31,2 ms; biaya AI Rp0.
- **Skenario (ASUMSI):** waktu memilih turun 8–13 menit; pertanyaan CS −40%; konversi +2 poin
  (contoh 1.000 sesi, AOV Rp250.000 → +Rp5 juta/bulan).
- **Belum terukur:** rating pengguna nyata, konversi aktual.
- Rencana pilot 2 minggu untuk mengukur.

### Slide 12 — Keterbatasan & Langkah Berikutnya

- Deploy online menunggu akun Neon/GitHub/Vercel.
- Katalog dummy belum punya produk jerawat untuk kulit sensitif.
- Belum ada uji pengguna nyata.
- Berikutnya: deploy, pilot 50–100 pengguna, perluas katalog, ukur KPI.

### Slide 13 — Penutup

- Masalah nyata → solusi sederhana → AI terukur → bukti uji.
- Terima kasih; siap menerima pertanyaan.
- Lampiran: `docs/LAPORAN.md`, `docs/PENGUJIAN.md`, `docs/AGENT_LOG.md`, repo Git.

> Jika waktu presentasi hanya 5 menit: lewati slide 7 dan 12, tetap tampilkan slide 9 (hasil evaluasi).

---

## 2. Skrip Demo 7 Menit

Persiapan sebelum tampil:

- PostgreSQL menyala; aplikasi berjalan (`npm run start`), tab browser sudah dibuka.
- Login dengan akun pengguna demo (jangan tampilkan password di layar lebih lama dari perlu).
- Terminal siap berisi output `npm run eval` (atau jalankan sebelum tampil).

| Waktu | Yang dilakukan | Kalimat kunci |
|---|---|---|
| 0:00–0:35 | Buka `/` | “Pelanggan bingung memilih produk. SkinMatch mengubah kuesioner 7 pertanyaan menjadi 3 rekomendasi yang bisa dijelaskan.” |
| 0:35–1:05 | Buka `/produk`, tunjukkan filter & pencarian | “Katalog 24 produk dummy; data nyata tidak dipakai.” |
| 1:05–1:25 | Login pengguna demo (isi otomatis) | “Sesi aman: cookie HttpOnly, password di-hash bcrypt.” |
| 1:25–3:05 | Isi kuesioner 7 langkah | “Setiap jawaban dipakai: jenis kulit & budget jadi filter wajib; keluhan, sensitivitas, tekstur menjadi vektor.” |
| 3:05–3:45 | Halaman hasil | “Tiga produk, skor 78%, dan alasan yang bisa dibaca. Skor ini hasil cosine, bukan angka acak.” |
| 3:45–4:15 | Klik bintang 5, buka riwayat | “Rating tersimpan; riwayat hanya milik pengguna ini.” |
| 4:15–4:30 | Coba buka hasil milik orang lain (opsional) | “Server menolak dengan 403 — bukan sekadar menyembunyikan menu.” |
| 4:30–5:40 | Login admin → `/admin` → `/admin/produk` → tambah lalu hapus produk | “Dashboard dari database. Produk yang pernah direkomendasikan tidak dihapus permanen, hanya dinonaktifkan agar riwayat utuh.” |
| 5:40–6:25 | Tunjukkan output `npm run eval` | “Precision@3 0.956 vs baseline 0.561; hard-filter 100%; 0 fallback.” |
| 6:25–7:00 | Tutup | “Keterbatasan: data dummy, belum deploy, belum uji pengguna nyata. Langkah berikutnya pilot dan deploy.” |

**Jika ada masalah saat demo:** jangan mengetik ulang semuanya; buka tab kedua yang sudah siap,
atau tunjukkan screenshot di `docs/screenshots/` dan output `PENGUJIAN.md`.

---

## 3. 20 Tanya Jawab

**1. Apa bagian “AI” dari aplikasi ini?**
Content-based recommendation: filter wajib, vektor 10 dimensi, lalu cosine similarity untuk
memeringkat produk. Logikanya di `src/lib/recommender.ts`, dipakai API dan skrip evaluasi.

**2. Kenapa tidak memakai LLM/ChatGPT?**
Tugas meminta fitur AI yang benar-benar berjalan dan bisa dievaluasi. Cosine bersifat lokal, gratis,
deterministik, dan bisa dihitung precision/recall. LLM berbayar tidak diperlukan dan sulit diuji
secara konsisten.

**3. Bagaimana cara kerja cosine similarity-nya?**
Profil pengguna dan atribut produk diubah menjadi vektor angka; kemiripan dihitung dari sudut antara
dua vektor. Semakin besar nilai (0–1), semakin banyak kebutuhan pengguna yang dipenuhi produk.

**4. Apa yang menjadi filter wajib?**
Produk harus aktif, harga ≤ budget, jenis kulit cocok, dan bebas parfum bila diminta atau dibutuhkan
(sensitivitas tinggi/pernah iritasi). Filter ini dijalankan sebelum ranking.

**5. Kenapa jenis kulit tidak masuk vektor?**
Karena jenis kulit adalah syarat mutlak (cocok/tidak), bukan sesuatu yang bisa “dikompromikan”.
Jika dimasukkan ke vektor, produk dengan kulit tidak cocok masih bisa mendapat skor tinggi.

**6. Dari mana bobot 3, 1,5, dan 1?**
Keluhan adalah kebutuhan utama (bobot 3); bebas alkohol penting untuk kulit sensitif (1,5); tekstur
ringan adalah preferensi (1). Bobot ditetapkan sebelum evaluasi dan tidak diubah setelah melihat
hasil.

**7. Apa arti precision@3 dan recall@3?**
Precision@3 = dari 3 rekomendasi teratas, berapa proporsi yang relevan. Recall@3 = dari semua produk
relevan, berapa proporsi yang berhasil masuk 3 teratas. Dirata-rata untuk 60 profil.

**8. Kenapa recall@3 hanya 0.638?**
Karena beberapa profil punya banyak produk relevan (hingga 14), sementara sistem hanya menampilkan 3.
Precision tetap tinggi (0.956), artinya yang ditampilkan hampir selalu relevan.

**9. Apa itu baseline popularitas dan kenapa dipakai?**
Baseline = 3 produk terpopuler yang lolos filter wajib. Ini pembanding sederhana untuk membuktikan
model tidak sekadar mengurutkan popularitas. Hasilnya 0.561 vs 0.956.

**10. Apa yang terjadi kalau tidak ada produk yang cocok?**
Ada dua mode: `popular_fallback` (kandidat ada tetapi skor semua 0 → urut popularitas) dan
`no_candidate` (tidak ada kandidat → hasil kosong + saran menaikkan budget/mengubah jawaban).
Keduanya diuji nyata dan assessment tetap tersimpan.

**11. Label “relevan” dibuat bagaimana? Tidak subjektif?**
Dibuat dengan aturan deterministik: produk lolos filter wajib dan menargetkan minimal satu keluhan
profil. Label dihitung dari atribut produk dummy; ini ground truth dummy, bukan penilaian manusia.

**12. Apakah hasil evaluasi bisa dipercaya?**
Untuk mengukur konsistensi internal sistem, ya — outputnya nyata dan bisa diulang dengan
`npm run eval`. Untuk mengukur kepuasan pengguna, belum; itu keterbatasan yang saya tulis jujur.

**13. Bagaimana keamanan password dan sesi?**
Password di-hash bcrypt 10 rounds dan tidak pernah dikembalikan API. Sesi berupa JWT HS256 di cookie
`sm_session` yang HttpOnly, SameSite=Lax, dan Secure saat HTTPS.

**14. Bagaimana mencegah pengguna melihat data orang lain?**
Setiap endpoint memeriksa kepemilikan di server: pemilik boleh, admin hanya boleh melihat (bukan
mengubah rating), pengguna lain mendapat 403. Tanpa login mendapat 401.

**15. Bagaimana mencegah SQL injection?**
Semua query memakai tagged template `sql\`...\`` dari postgres.js yang otomatis parameterized. Tidak
ada string SQL yang disambung dengan input pengguna.

**16. Kenapa produk yang sudah direkomendasikan tidak dihapus permanen?**
Agar riwayat dan rating pengguna tidak rusak. Sistem hanya menonaktifkannya (`deactivated`), sehingga
tidak muncul di katalog/rekomendasi baru tetapi data lama tetap utuh.

**17. Apakah aplikasi sudah online?**
Belum. Build produksi dan uji lokal sudah lulus; deploy menunggu akun Neon/GitHub/Vercel milik
mahasiswa. Langkahnya sudah ditulis di README.

**18. Apa dampak bisnisnya? Sudah terbukti?**
Yang terukur: precision 0.956, hard-filter 100%, API ±31 ms, biaya AI Rp0. Dampak seperti penurunan
waktu memilih atau kenaikan konversi masih **skenario/ASUMSI**; perlu pilot untuk membuktikan.

**19. Apa keterbatasan terbesar proyek ini?**
Data dan evaluasi masih dummy, belum ada pengguna nyata, dan deploy belum dilakukan. Katalog juga
belum punya produk jerawat untuk kulit sensitif, sehingga kombinasi itu menghasilkan `no_candidate`.

**20. Bagian mana yang dikerjakan AI coding agent, dan apakah Anda bisa menjelaskannya?**
Agent membantu menulis kode dan dokumen berdasarkan spesifikasi, dengan log di `docs/AGENT_LOG.md`
dan commit bertahap. Saya bisa menjelaskan alur utama: kuesioner → validasi API → filter wajib →
vektor & cosine di `recommender.ts` → simpan assessment/recommendations → tampil di `/hasil/[id]` →
rating ke tabel `feedback` → agregasi dashboard admin.

---

## 4. Tips Presentasi

- Buka dengan **masalah**, bukan teknologi: “Pelanggan bingung memilih produk.”
- Tunjukkan **satu alur utuh**, jangan berpindah-pindah halaman tanpa alasan.
- Sebut angka evaluasi **beserta artinya**, dan akui keterbatasan sebelum ditanya.
- Jika ditanya hal teknis di luar persiapan, tunjukkan file/kodenya (mis. `recommender.ts`) dan
  jelaskan alurnya; jangan mengarang.
- Siapkan backup: screenshot + output `npm run eval` + `docs/PENGUJIAN.md`.
