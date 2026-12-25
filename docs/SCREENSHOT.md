# DAFTAR SCREENSHOT — Emina × SkinMatch

Dokumen ini memandu penggunaan tangkapan layar untuk laporan & slide. Semua file tersimpan di
`docs/screenshots/` dan diambil dari aplikasi yang berjalan lokal
(`http://127.0.0.1:3100`) pada **25 Desember 2026**.

- Screenshot desktop: viewport **1280×900**. Khusus `17-form-aturan.png` memakai **1280×1050**
  agar seluruh isi form terlihat.
- Screenshot mobile: viewport **390×844**.
- Semua gambar diambil ulang pada 25 Desember 2026 setelah penyesuaian kontras. Halaman publik
  ditangkap tanpa sesi (cookie dibersihkan lebih dulu), sehingga header menampilkan
  **Masuk/Daftar**, bukan nama akun.
- Data yang tampil adalah data demo. Produk memakai nama, harga, dan packshot resmi Emina;
  atribut katalog adalah data kurasi prototipe.

> Catatan: tidak ada email atau data pribadi asli di dalam gambar. Akun yang tampil adalah akun
> demo (`Pengguna Demo` dan `Admin Emina`) serta satu akun uji berlabel `Pengguna Uji`.

## 1. Daftar File (19 screenshot)

| File | Halaman | Isi yang terlihat |
|---|---|---|
| `01-landing.png` | `/` | Hero “Kenali kulitmu…”, ringkasan cara kerja, awal katalog |
| `02-katalog.png` | `/` (digulir) | Grid 24 kartu Emina, pencarian, filter kategori & jenis kulit |
| `03-detail-produk.png` | `/produk/15` | Packshot, harga, deskripsi, manfaat, jenis kulit, bahan |
| `04-kuesioner.png` | `/kuesioner?mulai=1` | Langkah 1 dari 5 setelah memilih “Isi kuesioner baru”, progress bar 20%, pilihan jenis kulit |
| `05-kuesioner-sensitivitas.png` | `/kuesioner?mulai=1` | Langkah 4 dari 5: pertanyaan sensitivitas (Rendah/Sedang/Tinggi) |
| `06-hasil.png` | `/hasil/8` | Ringkasan profil (termasuk sensitivitas) + awal 3 kartu rekomendasi dengan persentase kecocokan |
| `07-rutinitas.png` | `/hasil/8` (digulir) | Panduan rutinitas pagi & malam dengan urutan dan produk |
| `08-riwayat.png` | `/riwayat` | Kartu riwayat: tanggal, kulit, sensitivitas, kebutuhan, keluhan, produk |
| `09-perbandingan.png` | `/riwayat` | Panel bandingkan dua hasil (#3 sensitif vs #8 berminyak) |
| `10-login.png` | `/login` | Panel editorial: headline serif, packshot dalam bingkai pink, form masuk, akun demo |
| `11-register.png` | `/register` | Form “Buat akun SkinMatch” + panel langkah 01–03 dan strip produk |
| `12-admin-dashboard.png` | `/admin` | Statistik database, aktivitas 7 hari, produk teratas |
| `13-admin-produk.png` | `/admin/produk` | Tabel produk, pencarian/filter, tombol tambah/ubah/hapus |
| `14-admin-kuesioner.png` | `/admin/kuesioner` | Tabel **5 pertanyaan**, dimensi, bobot, aksi, tautan aturan |
| `15-admin-katalog.png` | `/admin/katalog` | Katalog versi admin + ringkasan status produk |
| `16-admin-aturan.png` | `/admin/aturan` | Empat aturan prioritas produk, bonus, alasan, produk terkait |
| `17-form-aturan.png` | `/admin/aturan` | Form tambah aturan + pemilih produk dengan pencarian |
| `18-mobile-landing.png` | `/` (390px) | Tampilan ponsel: navbar menu, hero, tombol aksi |
| `19-kuesioner-pilihan.png` | `/kuesioner` | Pengguna yang sudah punya hasil: pilihan “Lihat hasil saya” atau “Isi kuesioner baru” |

## 2. Cara Mengambil Ulang

1. Jalankan aplikasi: `npm run build` lalu `npm run start` (atau `npm run dev`).
2. Untuk halaman yang butuh login, gunakan akun demo:
   - Admin: `admin@skinmatch.demo` / `admin1234`
   - Pengguna: `user@skinmatch.demo` / `user1234`
3. Atur jendela desktop ±1280px; untuk uji mobile pakai DevTools → mode perangkat ±390px.
4. Akun pengguna demo sudah punya riwayat, sehingga `/kuesioner` menampilkan pilihan lebih dahulu.
   Untuk merekam kuesioner, klik **Isi kuesioner baru** atau buka `/kuesioner?mulai=1`.
5. Simpan ke `docs/screenshots/` dengan nama di atas agar tautan dokumen tetap valid.
6. Pastikan tidak ada data pribadi asli, notifikasi pribadi, atau tab lain yang ikut terlihat.

Skrip otomatis (Chrome headless + CDP) dipakai untuk mengambil ulang seluruh daftar sekaligus;
skrip tidak disimpan di repo karena memakai cookie sesi demo sementara.

## 3. Checklist Sebelum Dikumpulkan

- [x] 19 screenshot inti tersedia dan dinamai sesuai daftar.
- [x] Tidak ada email/data pribadi asli di gambar.
- [x] Angka di dashboard konsisten dengan database demo (bukan angka tetap).
- [x] Screenshot mobile menunjukkan layout tidak terpotong secara horizontal.
- [x] Halaman admin hanya menampilkan menu admin; halaman pengguna tanpa menu admin.
- [x] Screenshot baru memuat fitur tambahan: pilihan ulang kuesioner, sensitivitas, alasan,
      rutinitas, perbandingan, dan aturan admin.

## 4. Catatan untuk Presentasi

- Tunjukkan **satu alur utuh**: katalog → login → kuesioner 5 langkah → hasil + rutinitas →
  riwayat → perbandingan.
- Siapkan akun pengguna yang **belum punya riwayat** agar demo empty state bersih, atau gunakan
  akun demo untuk menunjukkan riwayat dan perbandingan.
- Tunjukkan halaman **Aturan Rekomendasi** untuk menjelaskan bahwa admin dapat mengubah prioritas
  produk tanpa mengubah kode.
- Jika proyektor lambat, buka tab yang sudah dimuat sebelum presentasi dan simpan screenshot
  sebagai cadangan.
