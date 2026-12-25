# PRD — Emina × SkinMatch

| Item | Isi |
|---|---|
| Produk | Emina × SkinMatch — katalog & rekomendasi skincare |
| Versi | 2.0 (Emina × SkinMatch) |
| Tanggal | 25 Desember 2026 |
| Pemilik | Proyek individu UAS “AI dalam Bisnis” (Opsi A) |
| Status | Diimplementasikan, diuji lokal, dan live di <https://uas-natisha.vercel.app> |

---

## 1. Ringkasan

Emina × SkinMatch membantu pengguna memilih produk perawatan wajah Emina melalui kuesioner
singkat. Pengguna menjawab **5 pertanyaan** (jenis kulit, keluhan, kebutuhan, sensitivitas, tekstur),
sistem menampilkan 3 produk yang paling sesuai beserta persentase kecocokan dan alasan, lalu
panduan rutinitas pagi/malam. Hasil tersimpan di riwayat dan dua hasil dapat dibandingkan. Admin
dapat mengelola katalog, kuesioner, dan aturan prioritas produk tanpa mengubah kode.

Proyek ini **prototipe akademik**, bukan toko online, bukan diagnosis medis, dan tidak terafiliasi
dengan Emina/Paragon.

---

## 2. Profil Perusahaan

- **Merek:** Emina Cosmetics.
- **Perusahaan:** PT Paragon Technology and Innovation (ParagonCorp).
- **Peluncuran:** 13 Maret 2015.
- **Sasaran:** remaja dan dewasa muda; citra ceria, sederhana, terjangkau.
- **Kanal:** situs resmi <https://www.eminacosmetics.com/id> dan marketplace.
- **Kategori relevan:** pembersih wajah, micellar water, pelembap, tabir surya, toner, serum,
  masker, dan treatment.

Sumber: halaman *Tentang Kami* Emina, katalog resmi Emina, dan artikel Kompas (14 Maret 2015).

---

## 3. Masalah Bisnis

1. Banyak varian dengan nama/fungsi mirip → pengguna bingung memilih.
2. Istilah kandungan terasa teknis → sulit diterjemahkan menjadi keputusan.
3. Kebutuhan kulit berbeda (jenis kulit, keluhan, tujuan, tekstur) → satu produk tidak cocok untuk
   semua orang.
4. Pertanyaan berulang ke customer service tentang produk yang cocok.

**Peluang:** panduan mandiri berbasis kuesioner teks yang hasilnya transparan dan bisa dijelaskan.

---

## 4. Tujuan dan Indikator Keberhasilan

| Tujuan | Indikator | Target |
|---|---|---|
| Rekomendasi relevan | precision@3 pada 20 profil uji | ≥ 0,80 dan > baseline |
| Tidak ada hasil kosong | hard-filter pass / fallback | 100% / 0 |
| Konsisten | determinisme dua kali jalan | sama |
| Mudah dikelola | admin ubah kuesioner & aturan tanpa kode | ya |
| Responsif | overflow horizontal | tidak ada |
| Build sehat | typecheck, lint, build | lulus |

Hasil aktual: precision@3 **0.967** vs baseline **0.400**; recall@3 0.445; hard-filter 100%;
fallback 0/20; deterministik ya; build lulus (**29 route**).

---

## 5. Ruang Lingkup

### Termasuk (dibuat)

- Landing + katalog 24 produk, pencarian, filter kategori & jenis kulit.
- Detail produk (gambar, harga, deskripsi, manfaat, jenis kulit, bahan).
- Register, login, logout, sesi aman.
- Kuesioner dinamis **5 langkah** (jenis kulit, keluhan, kebutuhan, sensitivitas, tekstur;
  pertanyaan/pilihan/urutan/bobot dari database).
- Rekomendasi top-3 + persentase + alasan per produk + fallback jujur.
- Panduan rutinitas pagi/malam berurutan berdasarkan kategori.
- Riwayat dan detail hasil milik pengguna.
- Perbandingan dua hasil kuesioner (tanpa klaim medis).
- Dashboard admin, CRUD produk, unggah gambar, kelola kuesioner, **kelola aturan prioritas produk**.
- Tampilan responsif, loading/empty/error state, notifikasi, konfirmasi hapus.
- Evaluasi AI (`npm run eval`).

### TIDAK dibuat (batasan)

- Keranjang, checkout, pembayaran.
- Analisis foto/selfie, diagnosis medis.
- Integrasi akun/sistem Emina asli.
- Verifikasi email, lupa password, OAuth, 2FA.
- Notifikasi push/email, chatbot, aplikasi mobile native.
- Manajemen stok, riwayat pesanan, API berbayar.
- Rating bintang di UI (tabel `feedback` hanya dipertahankan di skema).

---

## 6. Proses Bisnis

### 6.1 As-is

1. Pengguna membuka situs/marketplace dan melihat banyak produk.
2. Pengguna membaca nama & deskripsi, sering tidak yakin membedakan varian.
3. Pengguna menebak, bertanya ke teman/CS, atau menunda pembelian.
4. Salah beli → tidak cocok → ulasan negatif/retur.

### 6.2 To-be

1. Pengguna membuka SkinMatch dan menekan “Mulai Kuesioner”.
2. Menjawab 5 pertanyaan (jenis kulit, keluhan, kebutuhan, sensitivitas, tekstur).
3. Sistem memfilter produk yang cocok, memberi skor, dan menampilkan 3 teratas + alasan.
4. Pengguna melihat rutinitas pagi/malam, membuka detail produk, atau menyimpan hasil di riwayat.
5. Admin memantau statistik dan memperbarui katalog/kuesioner/aturan bila perlu.

---

## 7. Role dan Hak Akses

| Peran | Hak |
|---|---|
| Tamu | Katalog, detail, cari/filter, daftar, login |
| Pengguna | + kuesioner, hasil, rutinitas, riwayat & perbandingan miliknya |
| Admin | + dashboard, CRUD produk, kelola kuesioner, kelola aturan prioritas, unggah gambar |

Pembatasan dilakukan di server (401/403), bukan hanya di UI.

---

## 8. User Story dan Kriteria Penerimaan

| ID | User story | Kriteria penerimaan |
|---|---|---|
| US-01 | Sebagai tamu, saya ingin melihat katalog agar tahu produk yang tersedia | 24 kartu tampil; pencarian & filter bekerja; gambar termuat |
| US-02 | Sebagai tamu, saya ingin melihat detail produk | Harga, deskripsi, manfaat, jenis kulit, bahan tampil |
| US-03 | Sebagai pengguna, saya ingin mengisi kuesioner agar mendapat rekomendasi | 5 langkah; validasi; hasil 3 produk + alasan; tersimpan |
| US-04 | Sebagai pengguna, saya ingin melihat riwayat | Daftar milik sendiri, terbaru di atas, bisa dibuka; empty state jelas |
| US-05 | Sebagai pengguna, saya ingin akun aman | Password hash; cookie HttpOnly; logout menghapus sesi |
| US-06 | Sebagai admin, saya ingin mengelola produk | Tambah/ubah/hapus; validasi 422; konfirmasi hapus |
| US-07 | Sebagai admin, saya ingin mengelola kuesioner | CRUD pertanyaan/pilihan, urutan, dimensi, bobot |
| US-08 | Sebagai admin, saya ingin melihat ringkasan | Statistik dari database, grafik 7 hari, top produk |
| US-09 | Sebagai pengguna, saya ingin tampilan nyaman di ponsel | Tidak ada overflow; grid menyesuaikan |
| US-10 | Sebagai pengguna, saya ingin tahu urutan pemakaian | Rutinitas pagi/malam berurutan, hanya produk katalog |
| US-11 | Sebagai pengguna, saya ingin membandingkan dua hasil | Pilih dua riwayat; tampil berdampingan; tanpa klaim medis |
| US-12 | Sebagai admin, saya ingin memprioritaskan produk | CRUD aturan + pilih produk; bonus tidak melewati filter kulit |

---

## 9. Kebutuhan Fungsional

| Kode | Kebutuhan |
|---|---|
| F-01 | Katalog publik hanya menampilkan produk aktif |
| F-02 | Pencarian nama dan filter kategori/jenis kulit |
| F-03 | Detail produk berdasarkan id |
| F-04 | Registrasi (nama, email unik, password ≥ 8) |
| F-05 | Login/logout dengan cookie sesi |
| F-06 | Kuesioner membaca pertanyaan aktif dari database |
| F-07 | Validasi jawaban: nilai sah, jumlah pilihan, pertanyaan wajib |
| F-08 | Rekomendasi deterministik top-3 + skor + alasan |
| F-09 | Simpan assessment + recommendations dalam satu transaksi |
| F-10 | Riwayat & detail hasil hanya untuk pemilik |
| F-11 | CRUD produk + unggah gambar/URL |
| F-12 | CRUD pertanyaan + opsi + urutan + bobot |
| F-13 | Dashboard statistik dari database |
| F-14 | Evaluasi offline precision/recall vs baseline |
| F-15 | Panduan rutinitas pagi/malam dari produk di database |
| F-16 | Perbandingan dua hasil milik pengguna |
| F-17 | CRUD aturan prioritas produk + pemilihan produk terkait |

---

## 10. Kebutuhan Non-Fungsional

| Aspek | Ketentuan |
|---|---|
| Bahasa | Indonesia sederhana, ramah |
| Responsif | 360px–desktop, tanpa overflow horizontal |
| Performa | API lokal < 2 detik untuk data 24 produk |
| Keamanan | bcrypt, JWT HttpOnly, otorisasi server, query parameterized |
| Validasi | Pesan jelas per kolom; status 422 |
| Aksesibilitas | Label form, fokus terlihat, kontras teks memadai |
| Privasi | Tidak ada data pribadi asli; hanya nama/email/hash |
| Pemeliharaan | Komponen reusable; logika AI terpusat di `recommender.ts` |
| Konten | Disclaimer “bukan diagnosis medis” dan “bukan katalog resmi” |

---

## 11. Aturan Bisnis

1. Produk nonaktif tidak tampil di katalog dan tidak dipakai rekomendasi.
2. Filter wajib = jenis kulit; bila kosong, sistem memakai semua produk aktif (fallback).
3. Skor memakai bobot dari pertanyaan: jenis kulit 2, keluhan 3, kebutuhan 3, sensitivitas 2,
   tekstur 1.
4. Maksimal 3 keluhan dihitung; keluhan “none” tidak menambah skor.
5. Bonus aturan admin ditambahkan setelah skor dasar; aturan tidak bisa melewati filter jenis kulit
   dan total bonus per produk dibatasi 6.
6. Urutan akhir: skor → popularitas → id (deterministik).
7. Persentase = skor / skor maksimum profil; fallback popularitas tanpa persentase.
8. Satu pengguna hanya bisa melihat assessment miliknya; admin tidak bisa mengubahnya.
9. Pertanyaan yang dinonaktifkan tidak muncul di kuesioner dan tidak dipakai evaluasi.
10. Nilai opsi harus termasuk nilai sah dimensi; server menolak nilai lain (422).
11. Hapus produk yang dipakai riwayat ditolak (relasi `RESTRICT`).
12. Rutinitas hanya memakai produk aktif; kategori yang tidak ada di database dilewati.
13. Perbandingan tidak boleh menyimpulkan kulit membaik atau memburuk.

---

## 12. Data dan Sumber

| Data | Sumber | Sifat |
|---|---|---|
| Nama, harga, gambar produk | Situs resmi Emina (`eminacosmetics.com/id`) | Nyata per 24 Des 2026, dapat berubah |
| Deskripsi & manfaat | Halaman produk resmi, diringkas | Ringkasan editorial |
| Jenis kulit, keluhan, kebutuhan, tekstur | Kurasi penulis | Data olahan untuk demo/evaluasi |
| Popularitas | Penilaian penulis | Dummy |
| Akun demo, profil uji | Dibuat sendiri | Dummy |

Katalog saat ini: 24 produk (pembersih, micellar water, pelembap, tabir surya). Kategori toner,
serum, dan masker belum ditambahkan karena data resmi yang terverifikasi belum lengkap.
Aturan prioritas bawaan: 4 aturan (jerawat, kulit berminyak, sensitif bebas parfum, tekstur gel).

---

## 13. Asumsi, Risiko, dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Atribut produk tidak resmi | Rekomendasi bisa dinilai kurang tepat | Tandai sebagai data olahan; admin dapat memperbarui |
| Harga berubah | Info katalog kedaluwarsa | Cantumkan tanggal pengambilan; admin dapat mengubah |
| Katalog belum lengkap | Pilihan terbatas | Tambah produk lewat admin/`db:products` |
| Upload di Vercel | File hilang saat redeploy | Gunakan URL gambar atau object storage |
| Evaluasi internal | Tidak mengukur kepuasan nyata | Rencanakan pilot dengan pengguna |

---

## 14. Definisi Selesai Proyek

- [x] Build, lint, typecheck lulus.
- [x] Semua halaman dan API berjalan lokal.
- [x] Kuesioner & rekomendasi tersimpan di database.
- [x] Admin dapat mengelola produk dan kuesioner.
- [x] Panduan rutinitas, riwayat detail, perbandingan, dan aturan admin berjalan.
- [x] Evaluasi AI terdokumentasi dengan angka nyata.
- [x] Dokumentasi pengujian, laporan, slide, dan screenshot diperbarui.
- [x] Deploy online di Vercel + Neon (`https://uas-natisha.vercel.app`, uji asap 9/9 lolos).

---

## 15. Pemetaan ke Rubrik

| Komponen | Bukti |
|---|---|
| Analisis bisnis | Bab A laporan; PRD bagian 2–3 |
| Perancangan | DESIGN (arsitektur, ERD, API, AI) |
| Implementasi | Aplikasi Next.js + PostgreSQL; bukti uji |
| Fitur AI | `recommender.ts` + evaluasi precision/recall |
| Etika & privasi | Disclaimer, data dummy, keamanan sesi |
| Presentasi | `SLIDE.md` + demo |
