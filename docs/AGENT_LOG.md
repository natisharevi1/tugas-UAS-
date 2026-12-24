# AGENT_LOG — Catatan Kerja Bersama AI Coding Agent

Format tiap entri: **Tanggal — Tahap/Fitur — Prompt mahasiswa — Yang dikerjakan — Hasil/bukti —
Error — Perbaikan — File**. Entri ditulis jujur setelah langkah selesai.

---

## 2026-12-24 — Tahap 1 (Ide) — 5 ide proyek lintas industri

- **Prompt mahasiswa:** Peran system analyst/architect/mentor; profil pemula, 1 hari, gratis,
  minat L'Oréal (masalah: pelanggan bingung memilih produk sesuai jenis kulit; rekomendasi
  berdasarkan kuesioner kulit); minta 5 ide dari perusahaan & industri berbeda dengan skor;
  kerjakan satu tahap lalu berhenti.
- **Yang dikerjakan:** Membaca PDF soal (`Soal UAS AI dalam Bisnis.pdf`) via ekstraksi teks;
  mencari sumber pendukung lewat web search; menyusun 5 ide: L'Oréal (Opsi A, rekomendasi
  kuesioner), Grab (forecast permintaan), Philips (prediksi no-show), Airbnb (rekomendasi harga),
  HSBC (skor kredit UMKM); skor 4 kriteria; rekomendasi Ide 1 L'Oréal (total 36/40).
- **Hasil/bukti:** Sumber utama yang dicek: artikel loreal.com tentang SkinConsultAI/Skin Genius,
  blog Philips (studi kasus BMC), blog Grab (AI ride guidance), IEEE Spectrum & blog Airbnb,
  artikel HSBC tentang AI MSME lending. Angka dampak yang tanpa sumber ditandai ASUMSI.
- **Error:** Alat `read` tidak bisa membaca PDF langsung; Python/Node tidak ada di komputer.
- **Perbaikan:** Mengunduh `pdfbox-app-3.0.3.jar` dari Maven Central, ekstrak teks PDF dengan Java 17
  (berhasil). Ditemukan noise karakter `?` pada sebagian huruf karena font PDF — isi tetap terbaca.
- **File:** tidak ada file proyek yang diubah (jawaban di chat).
- **Keputusan mahasiswa:** memilih **Ide 1 (L'Oréal)** lalu mengetik "LANJUT".

---

## 2026-12-24 — Tahap 2 (Spesifikasi) — PRD, DESIGN, AGENTS, RENCANA

- **Prompt mahasiswa:** "1 LANJUT" — memilih Ide 1 L'Oréal dan melanjutkan ke Tahap 2
  (spesifikasi, belum menulis kode aplikasi).
- **Yang dikerjakan:**
  - Mengecek isi folder kerja; ditemukan proyek lain **NestlAc Smart Expiry** (Java) di folder
    induk. Diputuskan proyek baru dibuat di subfolder `loreal-skinmatch/` agar tidak mengganggu
    proyek lama.
  - Mengecek alat: Java 17 ada; **Node.js, npm, git, gh belum terpasang**; `winget` tersedia;
    internet tersedia (unduh PDFBox & cek nodejs.org berhasil).
  - Menulis `docs/PRD.md`, `docs/DESIGN.md`, `AGENTS.md`, `docs/RENCANA.md`, dan file ini.
  - Merapikan kuesioner dari 8 menjadi **7 pertanyaan** agar semua input dipakai model
    (PRD §11 dan DESIGN §8).
- **Hasil/bukti:** File berhasil dibuat (daftar di bawah). **Belum ada kode aplikasi yang
  dijalankan**, belum ada database, belum ada angka hasil uji/evaluasi. Semua target tertulis
  sebagai target, bukan hasil.
- **Error:** tidak ada error pembuatan file. Catatan keterbatasan lingkungan: Node/Git belum ada →
  dicatat sebagai langkah pertama Tahap 3 di `AGENTS.md` dan `docs/RENCANA.md`.
- **Perbaikan:** menambahkan rencana instalasi Node/Git (winget/zip portable) dan rencana
  alternatif akun Neon/Vercel di `docs/RENCANA.md` §5–6.
- **File:**
  - `loreal-skinmatch/docs/PRD.md`
  - `loreal-skinmatch/docs/DESIGN.md`
  - `loreal-skinmatch/docs/RENCANA.md`
  - `loreal-skinmatch/AGENTS.md`
  - `loreal-skinmatch/docs/AGENT_LOG.md`
- **Keputusan yang menunggu mahasiswa (sebelum Tahap 3):**
  1. Siap membuat akun Neon, GitHub, dan Vercel saat diminta?
  2. Boleh agen memasang Node.js LTS & Git lewat `winget` (atau zip portable bila gagal)?
  3. Konfirmasi stack: Next.js + Tailwind + Neon Postgres + Vercel.
