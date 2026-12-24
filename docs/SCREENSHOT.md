# DAFTAR SCREENSHOT — Emina × SkinMatch

Dokumen ini memandu penggunaan tangkapan layar untuk laporan & slide. Semua file tersimpan di
`docs/screenshots/` dan diambil dari aplikasi yang berjalan lokal
(`http://127.0.0.1:3100`) pada **25 Desember 2026**, viewport **1280×900**.

> Catatan: data yang tampil adalah data demo. Nama pengguna non-demo pada screenshot dashboard
> disamarkan menjadi “Pengguna Terdaftar”. Tidak ada email atau data pribadi asli di dalam gambar.
> Produk yang tampil adalah produk Emina dengan packshot resmi.

## 1. Sudah Tersedia (12 file)

| File | Halaman | Isi yang terlihat |
|---|---|---|
| `01-landing.png` | `/` | Hero “Kenali kulitmu…”, ringkasan cara kerja, awal katalog |
| `02-katalog.png` | `/` (digulir) | Grid 24 kartu Emina, pencarian, filter kategori & jenis kulit |
| `03-detail-produk.png` | `/produk/15` | Packshot, harga, deskripsi, manfaat, jenis kulit, bahan |
| `04-kuesioner.png` | `/kuesioner` | Langkah 1 dari 4, progress bar, pilihan jenis kulit |
| `05-hasil.png` | `/hasil/5` | Ringkasan jawaban, 3 kartu rekomendasi, kecocokan, alasan |
| `06-riwayat.png` | `/riwayat` | Daftar hasil kuesioner milik pengguna demo |
| `07-login.png` | `/login` | Layout split-screen: panel cerita brand + form masuk |
| `08-register.png` | `/register` | Form “Buat akun SkinMatch” |
| `09-admin-dashboard.png` | `/admin` | Statistik database, aktivitas 7 hari, produk teratas |
| `10-admin-produk.png` | `/admin/produk` | Tabel produk, pencarian/filter, tombol tambah/ubah/hapus |
| `11-admin-kuesioner.png` | `/admin/kuesioner` | Editor pertanyaan, pilihan, urutan, dimensi & bobot |
| `12-admin-katalog.png` | `/admin/katalog` | Katalog versi admin + ringkasan status produk |

## 2. Cara Mengambil Ulang

1. Jalankan aplikasi: `npm run build` lalu `npm run start` (atau `npm run dev`).
2. Untuk halaman yang butuh login, gunakan akun demo:
   - Admin: `admin@skinmatch.demo` / `admin1234`
   - Pengguna: `user@skinmatch.demo` / `user1234`
3. Atur jendela desktop ±1280px; untuk uji mobile pakai DevTools → mode perangkat ±375px.
4. Simpan ke `docs/screenshots/` dengan nama di atas agar tautan dokumen tetap valid.
5. Pastikan tidak ada data pribadi asli, notifikasi pribadi, atau tab lain yang ikut terlihat.

Skrip otomatis (Chrome headless + CDP) dipakai untuk mengambil ulang seluruh daftar sekaligus;
skrip tidak disimpan di repo karena memakai cookie sesi demo sementara.

## 3. Screenshot Tambahan yang Disarankan (opsional)

| File | Isi |
|---|---|
| `13-eval-terminal.png` | Output `npm run eval` (precision/recall vs baseline) |
| `14-dialog-hapus.png` | Dialog konfirmasi hapus produk di `/admin/produk` |
| `15-mobile.png` | Landing atau kuesioner pada lebar ±375px |

## 4. Checklist Sebelum Dikumpulkan

- [x] 12 screenshot inti tersedia dan dinamai sesuai daftar.
- [x] Tidak ada email/data pribadi asli di gambar.
- [x] Angka di dashboard konsisten dengan database demo (bukan angka tetap).
- [ ] Screenshot mobile menunjukkan layout tidak terpotong.
- [ ] Halaman admin hanya menampilkan menu admin; halaman pengguna tanpa menu admin.
- [ ] Semua gambar yang dipakai dirujuk di `docs/LAPORAN.md`/`docs/SLIDE.md`.

## 5. Catatan untuk Presentasi

- Tunjukkan **satu alur utuh**: katalog → login → kuesioner → hasil → riwayat.
- Siapkan akun pengguna yang **belum punya riwayat** agar demo bersih, atau gunakan riwayat yang
  sudah ada untuk menunjukkan fitur.
- Jika proyektor lambat, buka tab yang sudah dimuat sebelum presentasi dan simpan screenshot
  sebagai cadangan.
