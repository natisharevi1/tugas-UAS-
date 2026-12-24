# DAFTAR SCREENSHOT — SkinMatch L'Oréal

Dokumen ini memandu pengambilan tangkapan layar untuk laporan & slide. Simpan semua file di
`docs/screenshots/` dengan nama yang sudah ditentukan agar mudah dirujuk.

## 1. Sudah Tersedia

| File | Isi | Diambil kapan |
|---|---|---|
| `01-landing.png` | Landing page (hero + penjelasan cara kerja) | Saat uji UI, viewport 800px |
| `02-hasil-rekomendasi.png` | Halaman hasil: 3 kartu produk, skor kemiripan, alasan, form rating | Saat uji UI (kuesioner uji, database kemudian direset) |
| `03-dashboard-admin.png` | Dashboard admin: 4 stat card, produk terpopuler, rating, sebaran jenis kulit | State demo bersih (2 akun, 0 kuesioner) |
| `15-admin-kuesioner.png` | Halaman admin **Kelola teks kuesioner** (editor 7 pertanyaan) | State demo bersih |

> Catatan: screenshot 02 memperlihatkan **data uji** yang kemudian dihapus saat database
> di-reset. Screenshot 03 sudah diambil ulang pada state bersih (2 akun, 0 kuesioner).

## 2. Perlu Diambil (melengkapi 10 halaman)

Ambil dalam keadaan **sudah login** bila halaman memerlukan akun. Gunakan akun demo:

- Admin: `admin@skinmatch.demo` / `admin1234`
- Pengguna: `user@skinmatch.demo` / `user1234`

| No | File yang disarankan | Halaman / aksi | Yang harus terlihat |
|---|---|---|---|
| 4 | `04-katalog.png` | `/produk` | Grid produk, filter kategori, kolom pencarian |
| 5 | `05-login.png` | `/login` | Form login + kartu akun demo + tombol **Isi otomatis** |
| 6 | `06-kuesioner.png` | `/quiz` langkah 1–2 | Pertanyaan, pilihan, progress “Langkah x dari 7” |
| 7 | `07-riwayat.png` | `/riwayat` (setelah 1–2 kuesioner) | Daftar riwayat, mode skor, jumlah produk, jumlah dinilai |
| 8 | `08-admin-produk.png` | `/admin/produk` | Tabel 24 produk, filter status, tombol tambah/ubah/hapus |
| 9 | `09-admin-form.png` | `/admin/produk` → **+ Tambah produk** | Form lengkap (nama, merek, kategori, harga, jenis kulit, keluhan, dll.) |
| 10 | `10-mobile.png` | `/` atau `/quiz` di lebar ±375px | Navbar & kartu tetap rapi (buka DevTools → mode perangkat) |

Opsional (nilai tambah):

| No | File | Isi |
|---|---|---|
| 11 | `11-eval-terminal.png` | Output `npm run eval` (precision/recall vs baseline) |
| 12 | `12-mode-fallback.png` | Hasil dengan banner `popular_fallback` atau `no_candidate` |
| 13 | `13-dialog-hapus.png` | Dialog konfirmasi hapus produk di `/admin/produk` |
| 14 | `14-register.png` | Halaman daftar akun |
| 15 | `15-admin-kuesioner.png` | Editor teks kuesioner di `/admin/kuesioner` (sudah tersedia) |

## 3. Cara Mengambil

**Di browser:**

1. Buka aplikasi (`npm run dev` atau `npm run start`).
2. Atur ukuran jendela: desktop ±1280px; mobile ±375px (DevTools → Toggle device toolbar).
3. Gunakan **Win + Shift + S** (Snipping Tool) atau tombol screenshot browser, lalu simpan ke
   `docs/screenshots/` dengan nama di atas.
4. Pastikan tidak ada data pribadi asli, notifikasi pribadi, atau tab lain yang ikut terlihat.

**Screenshot terminal untuk evaluasi:**

1. Jalankan `npm run eval` di PowerShell.
2. Salin seluruh output ke `docs/PENGUJIAN.md` §3 (sudah dilakukan), lalu screenshot bagian
   ringkasan keseluruhan + per jenis kulit.

## 4. Checklist Sebelum Dikumpulkan

- [ ] 10 screenshot inti tersedia dan dinamai sesuai daftar.
- [ ] Tidak ada data pribadi/email asli di gambar.
- [ ] Angka di screenshot konsisten dengan `docs/PENGUJIAN.md` (atau beri keterangan “data uji”).
- [ ] Screenshot mobile menunjukkan layout tidak terpotong.
- [ ] Halaman admin hanya menampilkan menu admin; halaman pengguna tanpa menu admin.
- [ ] Semua gambar dirujuk di `docs/LAPORAN.md`/`docs/SLIDE.md` bila dipakai.

## 5. Catatan untuk Presentasi

- Tunjukkan **satu alur utuh**: login → kuesioner → hasil → rating → riwayat (bukan hanya gambar).
- Siapkan akun pengguna yang **belum punya riwayat** agar demo bersih, atau gunakan riwayat yang
  sudah ada untuk menunjukkan fitur.
- Jika proyektor lambat, buka tab yang sudah dimuat sebelum presentasi.
