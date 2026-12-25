# SLIDE & SKENARIO DEMO — Emina × SkinMatch

Dokumen ini berisi kerangka slide, skrip demo, dan daftar tanya-jawab untuk presentasi UAS.
Angka yang dipakai adalah hasil nyata `npm run eval` pada katalog 24 produk.

---

## 1. Kerangka Slide

### Slide 1 — Judul

- **Emina × SkinMatch**
- Sistem Rekomendasi Skincare Berbasis Kuesioner dan Aturan Berbobot
- Nama / NIM, mata kuliah AI dalam Bisnis, 25 Desember 2026
- Catatan kecil: “Prototipe akademik — bukan katalog resmi Emina.”

### Slide 2 — Masalah

- Emina punya banyak varian dengan nama/fungsi mirip.
- Istilah kandungan terasa teknis bagi pembeli awam.
- Kebutuhan kulit berbeda: jenis kulit, keluhan, tujuan, tekstur.
- Akibatnya: ragu, salah beli, atau bertanya berulang ke CS.

### Slide 3 — Solusi

- 5 pertanyaan singkat → 3 produk + **persentase kecocokan** + **alasan**.
- Tanpa foto, tanpa checkout, tanpa klaim medis.
- Hasil dilengkapi **rutinitas pagi/malam**, bisa disimpan di riwayat, dan dua hasil bisa dibandingkan.
- Admin dapat mengubah pertanyaan, bobot, dan **aturan prioritas produk** tanpa mengubah kode.

### Slide 4 — Pengguna & Alur

| Peran | Aktivitas |
|---|---|
| Tamu | Lihat katalog, cari/filter, baca detail |
| Pengguna | Isi kuesioner, lihat hasil + rutinitas, buka riwayat, bandingkan hasil |
| Admin | Kelola produk, kuesioner & aturan, lihat dashboard |

Alur: Katalog → Kuesioner → Hasil + Rutinitas → Detail produk / Riwayat → Perbandingan.

### Slide 5 — Arsitektur

- Next.js full-stack: halaman React + Route Handlers.
- PostgreSQL + driver `postgres` (query parameterized).
- Autentikasi: bcrypt + JWT di cookie HttpOnly.
- AI: fungsi murni `recommender.ts`, tanpa API berbayar.

### Slide 6 — Cara Kerja AI

1. **Filter wajib:** produk aktif + cocok jenis kulit.
2. **Skor:** jenis kulit 2, keluhan 3 (maks. 3), kebutuhan 3, sensitivitas tinggi 2 (bebas parfum),
   tekstur 1.
3. **Bonus aturan admin:** 0–5 per aturan, total maks. 6; tidak bisa melewati filter jenis kulit.
4. **Normalisasi:** skor ÷ skor maksimum profil → persentase.
5. **Urutan:** skor → popularitas → id (deterministik).
6. **Alasan:** kalimat dari atribut yang benar-benar cocok.

### Slide 7 — Transparansi & Mode Hasil

- `rule_match`: ada skor, tampil persentase + alasan.
- `popular_fallback`: semua skor 0 → urut popularitas, tanpa persentase, dengan pesan jujur.
- `no_candidate`: tidak ada produk aktif.
- Bobot dimensi tersimpan di database dan dapat diubah admin.

### Slide 8 — Demo (placeholder)

Sisipkan tangkapan layar atau demo langsung:
1. Katalog & filter.
2. Detail produk.
3. Kuesioner 5 langkah (termasuk sensitivitas).
4. Hasil + alasan + rutinitas pagi/malam.
5. Riwayat + perbandingan dua hasil.
6. Dashboard admin + halaman Aturan Rekomendasi.

### Slide 9 — Evaluasi AI

| Metrik | Model | Baseline popularitas |
|---|---|---|
| precision@3 | **0.967** | 0.400 |
| recall@3 | **0.445** | 0.174 |
| hard-filter pass | **100%** | — |
| fallback | **0/20 profil** | — |
| deterministik | **YA** | — |

- 20 profil = 5 jenis kulit × 4 kebutuhan.
- Label relevan = produk yang cocok jenis kulit **dan** kebutuhan.
- Catatan: evaluasi mengukur konsistensi internal, belum kepuasan pengguna nyata.

### Slide 10 — Keamanan & Kualitas

- Password bcrypt (10 rounds); hash tidak pernah dikirim ke browser.
- Cookie `sm_session`: HttpOnly, SameSite=Lax, 7 hari.
- Otorisasi server: 401 (belum login), 403 (bukan admin/pemilik), termasuk endpoint aturan.
- Validasi 422 dengan pesan jelas; query parameterized.
- Upload dibatasi PNG/JPG/WEBP maks. 2 MB.
- Build, lint, typecheck lulus; tidak ada overflow horizontal.

### Slide 11 — Dampak & KPI

**Sudah terukur:** precision/recall, hard-filter, build, responsif.
**Masih asumsi:** waktu memilih turun 10 menit → 2 menit, conversion +35%, pertanyaan CS −20%.
**Belum diukur:** kepuasan pengguna nyata.

### Slide 12 — Keterbatasan & Langkah Berikutnya

- Katalog 24 produk; toner/serum/masker belum lengkap.
- Atribut produk adalah data olahan, bukan klaim resmi.
- Belum ada uji pengguna dan deploy online.
- Berikutnya: lengkapi katalog, pilot 20–30 responden, deploy Neon + Vercel.

### Slide 13 — Penutup

- Rekomendasi yang **deterministik, transparan, dan bisa dikelola admin**.
- Terima kasih — siap menerima pertanyaan.

---

## 2. Skrip Demo 7 Menit

| Waktu | Langkah | Yang dikatakan |
|---|---|---|
| 0:00–0:40 | Buka <https://uas-natisha.vercel.app> | “Ini katalog 24 produk Emina dengan pencarian dan filter, sudah online.” |
| 0:40–1:20 | Filter “Tabir surya”, buka satu produk | “Detail menampilkan harga, manfaat, jenis kulit, dan bahan.” |
| 1:20–2:00 | Login `user@skinmatch.demo` | “Akun demo pengguna; sesi aman di cookie HttpOnly.” |
| 2:00–4:00 | Isi kuesioner 5 langkah | “Pertanyaan, bobot, dan aturan dibaca dari database; bisa diubah admin.” |
| 4:00–5:00 | Halaman hasil | “Tiga produk, persentase, alasan, dan rutinitas pagi/malam yang bisa diperiksa.” |
| 5:00–5:40 | Riwayat & bandingkan dua hasil | “Hasil tersimpan per pengguna; perbandingan tanpa klaim medis.” |
| 5:40–6:40 | Login admin, dashboard, kuesioner & aturan | “Statistik dari database; pertanyaan, bobot, dan prioritas produk bisa diubah tanpa kode.” |
| 6:40–7:00 | Tutup | “Evaluasi precision@3 0.967 vs baseline 0.400.” |

**Cadangan bila jaringan/laptop bermasalah:** gunakan tangkapan layar di `docs/screenshots/`
atau jalankan aplikasi di laptop (`npm run dev` + PostgreSQL lokal, lihat `README.md`).

---

## 3. 20 Tanya Jawab

1. **Kenapa tidak memakai cosine?**
   Aturan berbobot lebih mudah dijelaskan, deterministik, dan tidak butuh data historis.
2. **Dari mana data produknya?**
   Nama, harga, dan gambar dari situs resmi Emina; atribut katalog dikurasi untuk demo.
3. **Apakah ini katalog resmi Emina?**
   Bukan. Ini prototipe akademik dan tidak terafiliasi.
4. **Bagaimana mencegah hasil kosong?**
   Jika filter jenis kulit kosong, sistem memakai semua produk aktif; jika semua skor 0, memakai
   popularitas.
5. **Apakah hasilnya acak?**
   Tidak. Tidak ada `Math.random()`; input sama menghasilkan output sama.
6. **Bagaimana bobot ditentukan?**
   Bobot awal ditetapkan sebelum evaluasi (jenis kulit 2, keluhan 3, kebutuhan 3, sensitivitas 2,
   tekstur 1) dan dapat diubah admin.
7. **Apa arti persentase kecocokan?**
   Skor mentah dibagi skor maksimum profil, bukan probabilitas.
8. **Kenapa recall lebih rendah dari precision?**
   Satu kombinasi bisa punya banyak produk relevan, sedangkan sistem hanya menampilkan 3.
9. **Apa label relevan pada evaluasi?**
   Produk yang cocok jenis kulit dan kebutuhan pada profil uji.
10. **Apakah evaluasi memakai pengguna nyata?**
    Belum. Evaluasi mengukur konsistensi internal; pilot pengguna direncanakan.
11. **Bagaimana keamanan password?**
    bcrypt 10 rounds; hash tidak pernah dikembalikan API.
12. **Bagaimana mencegah pengguna melihat riwayat orang lain?**
    API memeriksa kepemilikan assessment dan mengembalikan 403/404.
13. **Apakah admin bisa mengubah hasil pengguna?**
    Tidak. Admin hanya mengelola katalog, kuesioner, dan aturan prioritas. Aturan hanya menambah
    bonus skor dan tidak bisa melewati filter jenis kulit.
14. **Apa yang terjadi jika produk dihapus?**
    Produk yang dipakai riwayat ditolak karena relasi `RESTRICT`; admin dapat menonaktifkannya.
15. **Bagaimana gambar produk disimpan?**
    Packshot resmi di `public/products`; admin juga bisa mengunggah (maks. 2 MB) atau memakai URL.
16. **Apakah aplikasi bisa dipakai di ponsel?**
    Ya, diuji pada viewport 785px tanpa overflow; grid menyesuaikan.
17. **Apa keterbatasan terbesar?**
    Katalog belum lengkap dan belum ada validasi pengguna nyata.
18. **Apakah ini diagnosis medis?**
    Bukan. Ini panduan kosmetik; keluhan berat perlu dokter.
19. **Bagaimana rencana deploy?**
    Neon (database) + Vercel (hosting); upload lokal diganti URL gambar.
20. **Apa pengembangan berikutnya?**
    Lengkapi kategori produk, uji pengguna nyata, dan deploy Neon + Vercel. Aturan admin dan
    dimensi sensitivitas sudah tersedia.

---

## 4. Tips Presentasi

- Mulai dari masalah nyata, bukan dari teknologi.
- Tunjukkan satu alur lengkap, jangan semua halaman.
- Saat menjelaskan AI, tunjukkan **contoh perhitungan** sederhana.
- Jujur soal keterbatasan; dosen menghargai evaluasi yang sadar risiko.
- Siapkan screenshot cadangan dan akun demo sebelum presentasi.
