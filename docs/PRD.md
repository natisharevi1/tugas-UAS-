# PRD — SkinMatch L'Oréal

| Item | Isi |
|---|---|
| Versi | 1.1 (Tahap 2 — Spesifikasi; direvisi Tahap 3 agar sesuai implementasi) |
| Tanggal | 2026-12-24 |
| Proyek | UAS AI dalam Bisnis — proyek individu |
| Opsi | **A** (sistem informasi + fitur AI yang benar-benar berjalan) |
| Status | Spesifikasi. Aplikasi sudah diimplementasikan dan diuji lokal (lihat `docs/PENGUJIAN.md`); deploy online belum dilakukan. |

> **Catatan penting:** proyek ini adalah prototipe akademik dan **tidak terafiliasi** dengan L'Oréal.
> Semua produk, harga, pengguna, dan ulasan di aplikasi adalah **DATA DUMMY**.
> Data pribadi asli tidak dipakai.

---

## 1. Ringkasan

**SkinMatch L'Oréal** adalah aplikasi web tempat pengguna mengisi kuesioner singkat tentang
jenis kulit dan keluhannya, lalu mendapat **3 rekomendasi produk perawatan kulit** beserta
alasan kecocokan dan skor kemiripan. Admin mengelola katalog produk dan melihat dashboard
penggunaan. Fitur AI berupa **sistem rekomendasi berbasis konten (content-based filtering)**
yang dihitung dengan **cosine similarity** di server — berjalan lokal, tanpa API berbayar.

---

## 2. Profil Perusahaan

| Aspek | Keterangan |
|---|---|
| Nama | L'Oréal |
| Industri | Kecantikan dan perawatan kulit (beauty & personal care) |
| Asal | Prancis |
| Skala | Perusahaan multinasional; produk dijual di banyak negara |
| Merek contoh yang relevan | L'Oréal Paris, Garnier, Vichy, La Roche-Posay, CeraVe |
| Sumber profil | [loreal.com](https://www.loreal.com), [loreal-finance.com](https://www.loreal-finance.com) |

**Bukti perusahaan peduli pada masalah personalisasi perawatan kulit (sumber publik):**

- L'Oréal mengakuisisi ModiFace (AR/AI) dan meluncurkan diagnostik kulit berbasis AI;
  Vichy SkinConsultAI diluncurkan Januari 2019, lalu Skin Genius (L'Oréal Paris),
  Youth Finder (Lancôme), dan Skin Age Scan (Biotherm)
  — [loreal.com: Behind The Scenes Of The Skin Analyzer Apps](https://www.loreal.com/en/articles/science-and-technology/ri-behind-the-scenes-of-the-skin-analyzer-apps/).
- Diagnostik tersebut **berbasis foto/selfie** dan menganalisis tanda penuaan kulit
  — [loreal.com: L'Oréal and ModiFace AI-powered Skin Diagnostic](https://www.loreal.com/en/news/research-innovation/loreal-and-modiface-an-artificial-intelligencepowered-skin-diagnostic).

**Celah yang diambil proyek ini:** alat L'Oréal yang ada berfokus pada analisis foto.
Proyek ini membuat **rekomendasi berbasis kuesioner teks** (jenis kulit, keluhan, sensitivitas,
budget) sebagai langkah sebelum membeli. Tidak mengklaim diagnosis medis dan tidak memakai foto.

---

## 3. Masalah Bisnis

**Masalah:** Pelanggan bingung memilih produk yang cocok dengan jenis kulit dan keluhannya
ketika dihadapkan pada banyak pilihan produk perawatan kulit.

**Penyebab (analisis):**

1. Pilihan produk banyak lintas merek dalam satu grup (L'Oréal Paris, Garnier, Vichy,
   La Roche-Posay, CeraVe) dengan harga, tekstur, dan kandungan berbeda.
2. Informasi produk (kandungan, manfaat) sulit diterjemahkan pelanggan awam menjadi
   keputusan "produk mana yang cocok untuk saya".
3. Kebutuhan kulit tiap orang berbeda: jenis kulit, keluhan utama, tingkat sensitivitas, budget.

**Dampak bisnis — semua angka di bawah adalah ASUMSI/ESTIMASI awal, bukan fakta:**

- Pelanggan butuh waktu lebih lama memilih dan bisa berakhir tidak membeli (kehilangan penjualan).
- Risiko salah beli → produk tidak cocok, retur/penukaran, dan ulasan negatif.
- Pengalaman belanja kurang personal → peluang cross-selling/upselling beberapa merek L'Oréal hilang.
- Pertanyaan berulang ke customer service tentang "produk apa yang cocok untuk kulit saya".

**Mengapa bisnis butuh ini:** rekomendasi yang personal membantu pelanggan memutuskan lebih cepat,
mengurangi salah beli, dan menjadi pintu masuk ke portofolio produk L'Oréal.

---

## 4. Tujuan dan Indikator Keberhasilan

Target di bawah adalah **TARGET yang akan diukur**, bukan hasil. Hasil nyata ditulis di
`docs/PENGUJIAN.md` dan `docs/LAPORAN.md` setelah aplikasi diuji.

| Tujuan | Indikator | Target | Cara ukur |
|---|---|---|---|
| Pengguna dapat menyelesaikan kuesioner | Semua field wajib tervalidasi, hasil tampil | 100% skenario uji lulus | Uji black-box |
| Rekomendasi relevan | **precision@3** pada data uji dummy (60 profil) | ≥ 0,80 dan lebih tinggi dari baseline | `npm run eval` |
| Rekomendasi tidak melanggar syarat wajib | Hard-filter pass rate (produk aktif, harga ≤ budget, jenis kulit cocok) | 100% | `npm run eval` + uji black-box |
| Kecepatan | Waktu respons API rekomendasi | < 2 detik (lokal) | Diukur saat uji |
| Kepuasan pengguna terhadap rekomendasi | Rata-rata rating 1–5 dari feedback di aplikasi | ≥ 4,0 (target internal, ESTIMASI) | Data feedback dummy/uji coba |
| Dampak bisnis (ESTIMASI) | Waktu memilih produk; langkah keputusan | Dari asumsi 10–15 menit menjadi < 2 menit | Skenario simulasi + KPI di LAPORAN |

KPI lengkap beserta rumus dan dasar perhitungan ada di `docs/LAPORAN.md` (Tahap 5).

---

## 5. Ruang Lingkup

### Termasuk (dibuat)

- Halaman publik: landing page, katalog produk (baca saja, produk aktif).
- Autentikasi: registrasi, login, logout (password di-hash, sesi cookie HttpOnly).
- Kuesioner kulit (7 pertanyaan) untuk pengguna login.
- Mesin rekomendasi AI (content-based, cosine similarity) → top 3 produk + skor + alasan.
- Simpan hasil kuesioner & rekomendasi; halaman riwayat; detail hasil.
- Feedback rating 1–5 per produk yang direkomendasikan.
- Admin: CRUD produk (tambah, lihat, ubah, nonaktifkan/hapus), dashboard statistik.
- Tampilan responsif, pesan error jelas, empty state, label "data dummy" dan disclaimer.

### TIDAK dibuat (batasan)

- Tidak ada keranjang, checkout, pembayaran, atau pengiriman.
- Tidak ada analisis foto/selfie, diagnosis medis, atau klaim medis.
- Tidak ada integrasi dengan akun/sistem L'Oréal yang asli.
- Tidak ada verifikasi email, lupa password, OAuth/Google login, 2FA.
- Tidak ada notifikasi email/WhatsApp/push.
- Tidak ada chat/chatbot, multi-bahasa, aplikasi mobile native.
- Tidak ada manajemen stok, pesanan, kurir, atau laporan keuangan.
- Tidak ada API berbayar (LLM, vision, OCR) — AI berjalan lokal di server.
- Tidak ada data pengguna asli.

---

## 6. Proses Bisnis

### 6.1 As-is (sebelum aplikasi)

```mermaid
flowchart LR
    A["Pelanggan membuka situs / toko"] --> B["Melihat banyak produk lintas merek"]
    B --> C["Membaca deskripsi & kandungan sendiri"]
    C --> D{"Yakin cocok?"}
    D -- "Tidak yakin" --> E["Tanya CS / cari review / menunda beli"]
    E --> B
    D -- "Yakin" --> F["Membeli produk"]
    F --> G{"Cocok di kulit?"}
    G -- "Tidak" --> H["Retur / ulasan negatif / pindah merek"]
    G -- "Ya" --> I["Pembelian ulang"]
```

### 6.2 To-be (setelah aplikasi)

```mermaid
flowchart LR
    U["Pengguna"] --> A["Daftar / login"]
    U --> K["Lihat katalog produk"]
    A --> Q["Isi kuesioner kulit (7 pertanyaan)"]
    Q --> V["Validasi input di server"]
    V --> F["Filter wajib: produk aktif, harga <= budget, jenis kulit cocok"]
    F --> R["Ranking AI: cosine similarity profil vs produk"]
    R --> T["Tampil 3 rekomendasi + skor + alasan"]
    T --> S["Hasil & alasan tersimpan di riwayat"]
    T --> FB["Pengguna memberi rating 1-5"]
    ADM["Admin"] --> P["CRUD katalog produk"]
    P --> F
    ADM --> D["Dashboard: produk terpopuler, rata-rata rating, sebaran jenis kulit"]
    FB --> D
```

---

## 7. Role dan Hak Akses

| Role | Siapa | Boleh melakukan | Tidak boleh |
|---|---|---|---|
| **Tamu** (belum login) | Pengunjung | Lihat landing page, katalog produk aktif, daftar, login | Isi kuesioner, lihat riwayat, beri rating, akses `/admin` |
| **Pengguna** (`user`) | Pelanggan | Semua hak tamu + isi kuesioner, lihat hasil & riwayat **miliknya sendiri**, beri rating **miliknya sendiri** | Akses `/admin` atau API admin, melihat data pengguna lain |
| **Admin** (`admin`) | Pengelola toko/prototipe | Semua hak tamu + CRUD produk + dashboard admin | Mengubah hasil/rating pengguna lain, melihat password |

Aturan ditegakkan **di server** pada setiap route handler dan halaman terproteksi
(bukan hanya menyembunyikan menu di tampilan).

---

## 8. User Story dan Kriteria Penerimaan

| ID | User story | Kriteria penerimaan (definition of done) |
|---|---|---|
| US-01 | Sebagai pengunjung, saya ingin mendaftar dan login agar bisa memakai kuesioner. | Email unik; password minimal 8 karakter; password tersimpan sebagai hash; login salah menampilkan pesan jelas; logout menghapus sesi; setelah login diarahkan ke kuesioner/landing. |
| US-02 | Sebagai pengguna, saya ingin mengisi kuesioner kulit agar mendapat rekomendasi produk yang cocok. | 7 pertanyaan; keluhan maksimal 3; field wajib divalidasi di client dan server; submit membuat data assessment + 3 rekomendasi tersimpan; halaman hasil menampilkan produk, skor kemiripan (0–100), alasan, disclaimer. |
| US-03 | Sebagai pengguna, saya ingin melihat riwayat hasil kuesioner saya. | Daftar riwayat hanya milik saya, urut terbaru; bisa membuka detail hasil; pengguna lain mendapat 403/404 jika mencoba membuka ID milik orang lain. |
| US-04 | Sebagai pengguna, saya ingin memberi rating pada produk yang direkomendasikan. | Rating 1–5; satu rating per (assessment, produk), mengirim ulang memperbarui nilai; hanya pemilik assessment yang boleh; rata-rata rating muncul di dashboard admin. |
| US-05 | Sebagai admin, saya ingin mengelola katalog produk agar rekomendasi tetap relevan. | CRUD produk (nama, merek, kategori, harga, jenis kulit, keluhan, kandungan, tekstur, bebas parfum, bebas alkohol, deskripsi, status aktif); validasi server; produk nonaktif tidak pernah direkomendasikan; hanya admin yang boleh (pengguna biasa → 403). |
| US-06 | Sebagai admin, saya ingin melihat dashboard agar tahu produk mana yang sering direkomendasikan dan bagaimana kepuasan pengguna. | Menampilkan total pengguna, total assessment, 5 produk paling sering direkomendasikan, rata-rata rating per produk, sebaran jenis kulit. Data dari database, bukan angka tetap. |
| US-07 | Sebagai pemilik sistem, saya ingin akses per role aman. | Semua endpoint terlindungi dicek di server; password tidak pernah dikembalikan API; tidak ada rahasia di repo. |

---

## 9. Kebutuhan Fungsional

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| FR-01 | Registrasi | Nama, email (unik), password ≥ 8 karakter; password di-hash bcrypt. | P0 |
| FR-02 | Login / logout | Verifikasi email + password; set/hapus cookie sesi HttpOnly. | P0 |
| FR-03 | Katalog publik | Daftar produk aktif dengan filter kategori (opsional) dan detail produk. | P1 |
| FR-04 | Kuesioner kulit | 7 pertanyaan (lihat bagian 11); disimpan sebagai `assessments`. | P0 |
| FR-05 | Rekomendasi AI | Top 3 produk: filter wajib → cosine similarity → urutkan → simpan ke `recommendations`. | P0 |
| FR-06 | Halaman hasil | Kartu 3 produk + skor kemiripan + alasan + disclaimer + form rating. | P0 |
| FR-07 | Riwayat | Daftar assessment milik pengguna + tautan ke hasil. | P1 |
| FR-08 | Rating | Rating 1–5 per produk hasil; upsert; hanya pemilik. | P1 |
| FR-09 | Admin CRUD produk | Tambah, ubah, aktif/nonaktif, hapus produk. | P0 |
| FR-10 | Dashboard admin | Statistik: total pengguna, total assessment, produk terpopuler, rata-rata rating, sebaran jenis kulit. | P1 |
| FR-11 | Proteksi akses | Cek sesi & role di server untuk semua halaman/endpoint terlindungi. | P0 |
| FR-12 | Halaman error/empty state | Pesan jelas untuk input salah, data kosong, dan hasil tanpa kandidat. | P1 |
| FR-13 | Evaluasi AI | Skrip `npm run eval` menghasilkan precision@3 vs baseline. | P0 |

## 10. Kebutuhan Non-Fungsional

| ID | Aspek | Ketentuan |
|---|---|---|
| NFR-01 | Kemudahan pakai | Bahasa Indonesia sederhana; alur kuesioner ≤ 2 menit; mobile-first, responsif di lebar 360px dan desktop. |
| NFR-02 | Performa | Halaman utama < 3 detik di lokal; API rekomendasi < 2 detik. |
| NFR-03 | Keamanan | Password bcrypt; cookie HttpOnly + SameSite=Lax (+ Secure saat produksi); query SQL parameterized; validasi di server; rahasia hanya di `.env.local`/environment Vercel; tidak ada API key di repo publik. |
| NFR-04 | Privasi & etika | Tidak minta data pribadi sensitif; hanya data dummy; disclaimer "bukan diagnosis medis"; tidak ada klaim medis. |
| NFR-05 | Keandalan | Error ditangani: pesan jelas, tidak crash; kegagalan AI tidak memalsukan hasil. |
| NFR-06 | Kompatibilitas | Browser modern (Chrome/Edge/Firefox); Windows untuk pengembangan; ter-deploy di Vercel (target). |
| NFR-07 | Kemudahan dijelaskan | Kode sederhana, satu bahasa (TypeScript), file kecil, komentar Bahasa Indonesia, tanpa ORM/abstraksi berlebihan. |
| NFR-08 | Aksesibilitas dasar | Kontras cukup, label form, tombol punya teks, status loading/error terbaca. |

---

## 11. Aturan Bisnis

**Pertanyaan kuesioner (7) — semuanya dipakai oleh model:**

1. Jenis kulit — pilih 1: normal / kering / berminyak / kombinasi / sensitif. *(wajib)*
2. Keluhan utama — pilih 1–3: jerawat, kusam, kering/dehidrasi, minyak berlebih, garis halus/penuaan, noda gelap, kemerahan, pori-pori besar. *(wajib)*
3. Tingkat sensitivitas — rendah / sedang / tinggi. *(wajib)*
4. Budget maksimal — ≤ Rp150.000 / ≤ Rp300.000 / ≤ Rp500.000 / bebas. *(wajib)*
5. Tekstur yang disukai — ringan / kaya / apa saja. *(wajib)*
6. Apakah produk wajib bebas parfum? — ya / tidak wajib. *(wajib)*
7. Apakah Anda pernah mengalami iritasi setelah memakai produk baru? — ya / tidak. *(wajib)*

**Pemetaan ke model (ringkas; detail di DESIGN §8):**

- Q1 → **filter wajib** jenis kulit (produk harus memuat jenis kulit tersebut; bukan dimensi vektor).
- Q2 → dimensi keluhan (bobot 3).
- Q3, Q6, Q7 → dimensi "bebas parfum" dan "bebas alkohol": bila sensitivitas sedang/tinggi, atau Q6 = ya, atau Q7 = ya → butuh bebas parfum; bila sensitivitas tinggi atau Q7 = ya → butuh bebas alkohol.
- Q5 → dimensi "tekstur ringan".
- Q4 → filter wajib harga ≤ budget.

**Aturan:** keluhan maksimal 3; budget menentukan batas harga; produk nonaktif tidak direkomendasikan;
alur hasil = filter wajib → ranking cosine; hasil selalu 3 produk maksimal; satu rating per
(assessment, produk); teks "cocok" tidak boleh menjanjikan hasil medis.

---

## 12. Data dan Sumber

| Data | Isi | Sumber | Status |
|---|---|---|---|
| Katalog produk | 24 produk dummy: nama, merek (dari portofolio L'Oréal), kategori, harga IDR, jenis kulit, keluhan, kandungan utama, tekstur, bebas parfum/alkohol, deskripsi, popularitas dummy | Nama merek, fakta umum produk dari situs resmi merek; **seluruh atribut & harga adalah karangan simulasi** | DATA DUMMY |
| Pengguna demo | 1 admin + 1 pengguna | Dibuat oleh skrip seed | DATA DUMMY |
| Data evaluasi AI | 60 profil kuesioner sintetis + daftar produk relevan | Dibuat tim proyek berdasarkan aturan pelabelan di DESIGN §8 | DATA DUMMY |
| Feedback | Rating pengguna selama pengujian | Aplikasi | DATA DUMMY |
| Sumber pendukung masalah | Artikel resmi L'Oréal & ModiFace (lihat §2) | Publik | Terverifikasi saat Tahap 1 |

**Daftar pustaka lengkap** ditulis di `docs/LAPORAN.md`. Tidak ada data pribadi asli, tidak ada
email/telepon/nomor identitas nyata, tidak ada gambar berhak cipta (produk ditampilkan dengan
warna + inisial/emoji, bukan foto resmi).

---

## 13. Asumsi, Risiko, dan Rencana Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Data dummy kurang realistis | Evaluasi tidak bermakna | Atribut produk diisi konsisten; keterbatasan ditulis jujur di PENGUJIAN & LAPORAN |
| Evaluasi dinilai "hanya mencocokkan aturan" | Nilai fitur AI turun | Rekomendasi memakai vektor + cosine (bukan if-else); ada baseline pembanding; alasan & skor transparan |
| Kuesioner terasa seperti kuis | Pengguna bingung | Pertanyaan singkat, ada penjelasan, semua field berlabel |
| Waktu 1 hari habis | Fitur tidak selesai | Prioritas P0 dikerjakan dulu; P1/P2 menyusul; deploy tetap dijadwalkan |
| Masalah etis/klaim medis | Dianggap tidak bertanggung jawab | Disclaimer di halaman hasil & laporan; tidak ada klaim menyembuhkan |
| Rahasia bocor ke repo | Pelanggaran aturan | `.env*` di `.gitignore`; hanya `.env.example`; cek `git status` sebelum commit |
| Akun hosting/DB gratis berubah kuota | Deploy gagal | Cek saat Tahap 5; alternatif: Vercel + Neon gratis, atau demo lokal + README |

---

## 14. Definisi Selesai Proyek

- Semua kebutuhan **P0** dan **P1** berfungsi dan sudah diuji (bukti di `docs/PENGUJIAN.md`).
- Evaluasi AI dijalankan dengan data uji terpisah dan dibandingkan baseline.
- Aplikasi berjalan lokal (`npm run dev`) dan (target) ter-deploy online.
- Repo Git berisi riwayat commit kecil dan `.env` tidak pernah ikut.
- `AGENT_LOG.md` terisi; laporan, screenshot, slide, README lengkap.

## 15. Pemetaan ke Rubrik

| Komponen rubrik | Bobot | Dipenuhi oleh |
|---|---|---|
| Analisis masalah bisnis | 15% | PRD §2–3, sumber publik, KPI terukur (LAPORAN) |
| Kebutuhan & perancangan | 15% | PRD §7–11, DESIGN (arsitektur, ERD, wireframe) |
| Fungsionalitas aplikasi | 25% | Alur utama end-to-end, multi-role, CRUD, riwayat, feedback |
| Fitur AI / kelengkapan | 15% | Recommender cosine, evaluasi precision@3 vs baseline, alasan & fallback |
| Pemanfaatan coding agent | 10% | `AGENTS.md`, log prompt, commit bertahap |
| Dampak bisnis & KPI | 10% | Rencana KPI di §4 dan LAPORAN §5 (ESTIMASI berrumus) |
| Presentasi & demo | 10% | `SLIDE.md`, skenario demo, tanya jawab |
| Nilai tambah | +5 | Deploy online, UI rapi, (opsional) validasi pengguna nyata |
