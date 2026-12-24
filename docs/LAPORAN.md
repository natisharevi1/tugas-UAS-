# LAPORAN PROYEK — Emina × SkinMatch

| Item | Isi |
|---|---|
| Judul | Emina × SkinMatch — Sistem Rekomendasi Skincare Berbasis Kuesioner dan Aturan Berbobot |
| Mata kuliah | AI dalam Bisnis — UAS (proyek individu, **Opsi A**) |
| Nama / NIM | ____________________________ / ____________________________ |
| Tanggal | 25 Desember 2026 |
| Status | Aplikasi selesai dibangun & diuji lokal; **deploy online belum dilakukan** (menunggu akun) |

> **Pernyataan:** proyek ini adalah prototipe akademik, **bukan diagnosis medis**, dan **tidak
> terafiliasi** dengan Emina maupun PT Paragon Technology and Innovation. Nama produk, harga, dan
> foto diambil dari situs resmi Emina sebagai materi katalog prototipe. Atribut katalog (jenis
> kulit, keluhan, kebutuhan, tekstur) dan profil uji adalah **data olahan/dummy** untuk keperluan
> demo dan evaluasi, bukan klaim resmi produsen. Angka dampak bisnis yang tidak terukur ditandai
> **ASUMSI**.

---

## Ringkasan Eksekutif

Pelanggan muda sering bingung memilih produk perawatan kulit karena varian banyak, istilah
kandungan terasa teknis, dan kebutuhan tiap orang berbeda. **Emina × SkinMatch** adalah aplikasi web
yang mengubah kebingungan itu menjadi keputusan dalam kurang dari dua menit: pengguna menjawab
**5 pertanyaan** (jenis kulit, keluhan, kebutuhan utama, sensitivitas, preferensi tekstur), lalu
sistem menampilkan **3 produk Emina** beserta **persentase kecocokan**, **alasan** yang mudah
dibaca, dan **panduan rutinitas pagi/malam**. Hasil tersimpan di riwayat dan dua hasil dapat
dibandingkan berdampingan.

Fitur AI berupa *content-based recommendation* dengan **aturan berbobot** (rule-based) yang berjalan
di server sendiri, tanpa API berbayar dan tanpa unsur acak. Admin juga dapat menambah **aturan
prioritas produk** (bonus skor) tanpa mengubah kode; aturan tidak bisa melewati filter jenis kulit.
Pada evaluasi **20 profil uji** yang dibangkitkan dari kombinasi jenis kulit × kebutuhan, model
mencapai **precision@3 = 0.967** dan **recall@3 = 0.445**, jauh di atas baseline popularitas
(**0.400 / 0.174**), dengan **100% item lolos filter wajib** dan **0 fallback**. Aplikasi sudah
diuji end-to-end: autentikasi, kuesioner, rekomendasi, rutinitas, riwayat, perbandingan, CRUD
produk, pengelolaan kuesioner, dan pengelolaan aturan oleh admin.

---

## A. Analisis Masalah Bisnis

### A.1 Profil Perusahaan

Emina adalah merek kosmetik dan perawatan kulit Indonesia yang berada di bawah **PT Paragon
Technology and Innovation (ParagonCorp)**. Emina diluncurkan pada **13 Maret 2015** dengan sasaran
utama remaja dan dewasa muda, serta citra kecantikan yang ceria, sederhana, dan terjangkau.
Katalog resminya mencakup perawatan wajah (pembersih, micellar water, pelembap, tabir surya) dan
make-up, dijual melalui situs resmi serta marketplace.

Sumber publik yang dipakai (dicek 24–25 Desember 2026):

1. Emina Cosmetics, *Tentang Kami* — <https://www.eminacosmetics.com/tentang-kami>
2. Emina Cosmetics, *Katalog Produk* — <https://www.eminacosmetics.com/id>
3. Kompas.com, *Emina, Produk Kecantikan yang Praktis, Ringan dan Menggemaskan* (14 Maret 2015) —
   <https://lifestyle.kompas.com/read/2015/03/14/090000920/Emina.Produk.Kecantikan.yang.Praktis.Ringan.dan.Menggemaskan>
4. Paragon Technology and Innovation — <https://www.paragon-innovation.com/>

### A.2 Masalah

**Masalah utama:** pelanggan bingung memilih produk yang cocok dengan jenis kulit dan keluhannya
ketika dihadapkan pada banyak varian dalam satu merek.

Penyebab yang dianalisis:

1. **Varian sangat banyak** dengan nama dan fungsi yang mirip (mis. beberapa jenis facial wash,
   micellar water, dan sunscreen dengan SPF berbeda).
2. **Informasi teknis sulit diterjemahkan** pelanggan awam menjadi keputusan “produk mana yang
   cocok untuk saya”.
3. **Kebutuhan kulit berbeda-beda**: jenis kulit, keluhan utama, tujuan perawatan, dan preferensi
   tekstur.

Celah yang diambil: panduan berbasis **kuesioner teks** sebagai langkah sebelum membeli — tanpa
foto, tanpa klaim medis, dan hasilnya bisa dijelaskan alasannya.

### A.3 Dampak Bisnis (ASUMSI)

Angka berikut adalah **asumsi awal** untuk kerangka KPI, bukan hasil pengukuran:

- Waktu memilih produk 5–15 menit; sebagian pelanggan menunda atau batal membeli.
- Salah beli meningkatkan retur/penukaran dan ulasan negatif.
- Pengalaman kurang personal mengurangi peluang pembelian ulang.
- Pertanyaan berulang ke customer service: “produk apa yang cocok untuk kulit saya?”.

---

## B. Kebutuhan dan Solusi

### B.1 Ruang Lingkup

**Dibuat:** landing + katalog publik 24 produk, pencarian & filter, detail produk, register/login/
logout, kuesioner **5 langkah** yang dapat dikelola admin, rekomendasi top-3 + persentase kecocokan +
alasan per produk, **panduan rutinitas pagi/malam**, riwayat & detail hasil, **perbandingan dua
hasil**, **aturan prioritas produk oleh admin**, dashboard admin, CRUD produk (termasuk unggah
gambar), pengelolaan pertanyaan/pilihan/urutan/bobot kuesioner, tampilan responsif, validasi server,
empty/error state, serta label data prototipe & disclaimer.

**Tidak dibuat:** keranjang/checkout/pembayaran, analisis foto, diagnosis medis, integrasi sistem
Emina asli, verifikasi email/lupa password/OAuth/2FA, notifikasi, chatbot, aplikasi mobile native,
manajemen stok, API berbayar, dan data pengguna asli.

### B.2 Peran dan Hak Akses

| Peran | Boleh | Tidak boleh |
|---|---|---|
| Tamu | Lihat landing & katalog aktif, cari/filter produk, daftar, login | Isi kuesioner, lihat riwayat, akses admin |
| Pengguna | Semua hak tamu + kuesioner, hasil & riwayat **miliknya** | Akses admin, melihat data pengguna lain |
| Admin | Semua hak tamu + dashboard, CRUD produk, kelola kuesioner, **kelola aturan prioritas produk**, unggah gambar | Mengubah hasil pengguna lain, melihat password |

Aturan ditegakkan **di server** (bukan hanya menyembunyikan menu): endpoint terlindungi
mengembalikan **401** bila belum login dan **403** bila role/kepemilikan tidak sesuai. Halaman
kuesioner menampilkan pesan khusus bila akun yang masuk adalah admin.

### B.3 Kebutuhan Utama

- **Fungsional:** registrasi & login aman; kuesioner tervalidasi; rekomendasi deterministik dan
  tersimpan; riwayat; CRUD produk; pengelolaan kuesioner tanpa ubah kode; dashboard dari database;
  evaluasi AI.
- **Non-fungsional:** Bahasa Indonesia sederhana; responsif 360px–desktop; API rekomendasi < 2 detik
  pada data lokal; password bcrypt; cookie HttpOnly; query parameterized; rahasia tidak masuk repo;
  tidak ada data pribadi asli; tidak ada klaim medis.

### B.4 Indikator Keberhasilan: target vs hasil

| Indikator | Target | Hasil nyata | Status |
|---|---|---|---|
| Build produksi & lint | Lulus tanpa error | `typecheck`, `lint`, `build` exit 0 (**29 route**) | Tercapai |
| precision@3 (20 profil uji) | ≥ 0,80 dan > baseline | **0.967** vs baseline **0.400** | Tercapai |
| Hard-filter pass | 100% | **100.0%** | Tercapai |
| Rekomendasi deterministik | Sama pada dua kali jalan | **YA** | Tercapai |
| Fallback pada profil uji | 0 | **0 dari 20 profil** | Tercapai |
| Tampilan responsif | Tanpa overflow horizontal | `scrollWidth == clientWidth` (785px) di katalog, detail, kuesioner, admin | Tercapai |
| Kepuasan pengguna nyata | ≥ 4,0 | **belum diuji pengguna nyata** | Belum terukur |
| Waktu memilih < 2 menit | < 2 menit | alur 5 langkah; **belum diukur dengan pengguna** | Belum terukur |

---

## C. Perancangan Sistem

### C.1 Arsitektur

Satu proyek **Next.js (full-stack)**:

- **Frontend**: halaman React (TypeScript) + Tailwind CSS. Halaman pengguna dan admin memanggil API
  memakai `fetch`, sehingga alurnya mudah dijelaskan: browser → API → database.
- **Backend**: *Route Handlers* Next.js di `src/app/api/**/route.ts`. Validasi, aturan role, dan
  query SQL berada di sini.
- **Database**: PostgreSQL. Driver **`postgres`** (postgres.js) dengan *tagged template*
  ``sql`...` `` (parameterized → aman dari SQL injection). Koneksi lewat `DATABASE_URL`.
- **AI**: modul fungsi murni `src/lib/recommender.ts` (aturan berbobot), dipanggil API dan skrip
  evaluasi. Tidak ada API berbayar dan tidak ada unsur acak.

```mermaid
flowchart TB
    B["Browser: Pengguna / Admin"] --> P["Halaman React (Next.js)"]
    P -->|"fetch JSON /api/..."| A["Route Handlers /api/*"]
    A --> AU["src/lib/auth.ts: sesi, hash, cek role"]
    A --> RE["src/lib/recommender.ts: aturan berbobot"]
    A --> DB[("PostgreSQL (lokal / Neon)")]
    AU --> DB
    RE -.->|"menerima daftar produk dari API"| A
    EV["scripts/eval-recommender.ts (npm run eval)"] --> RE
    EV --> D2["data/products.json + data/quiz-questions.json"]
```

### C.2 Model Data (8 tabel)

| Tabel | Isi penting |
|---|---|
| `users` | id, nama, email unik, `password_hash`, role (`user`/`admin`), created_at |
| `products` | nama, brand, kategori (6 pilihan), harga, deskripsi, `benefits[]`, `skin_types[]`, `concerns[]`, `needs[]`, `ingredients[]`, tekstur, bebas parfum/alkohol, popularitas, gambar, `is_active` |
| `quiz_questions` | key, urutan `step`, judul, bantuan, tipe (`single`/`multi`), `dimension`, `weight`, `max_select`, `options` (JSONB), `is_active` |
| `assessments` | jawaban `answers` (JSONB), kolom ringkasan lama (jenis kulit/keluhan/sensitivitas/tekstur), `result_mode`, created_at |
| `recommendations` | assessment_id, product_id, skor, rank 1–3, `reasons[]` |
| `recommendation_rules` | nama aturan, dimensi pemicu, nilai, bonus 0–5, alasan, `is_active` |
| `recommendation_rule_products` | relasi banyak-ke-banyak aturan ↔ produk |
| `feedback` | rating 1–5 (tabel dipertahankan, **tidak dipakai di UI/API versi ini**) |

Relasi utama: satu pengguna punya banyak assessment; satu assessment punya maksimal tiga
recommendation; recommendation menunjuk produk; satu aturan dapat terhubung ke banyak produk.

### C.3 Rancangan AI (Aturan Berbobot)

1. **Filter wajib**: hanya produk `is_active` dan cocok dengan jenis kulit pengguna. Bila hasil
   filter kosong, sistem memakai seluruh produk aktif agar pengguna tetap mendapat rekomendasi.
2. **Skor aturan** dari atribut nyata produk:
   - jenis kulit cocok: **2**
   - setiap keluhan yang cocok: **3** (maksimal 3 keluhan)
   - kebutuhan utama cocok: **3**
   - sensitivitas tinggi + produk bebas parfum: **2**
   - tekstur sesuai preferensi: **1**
3. **Bonus aturan admin**: bila jawaban pengguna memenuhi aturan aktif (mis. jerawat atau kulit
   berminyak), produk terkait mendapat bonus 0–5. Bonus **tidak bisa melewati filter jenis kulit**
   dan total bonus per produk dibatasi **6 poin**. Maksimal 2 alasan dari aturan per produk.
4. **Normalisasi**: skor dibagi skor maksimum profil → **persentase kecocokan** (0–100%).
5. **Urutan**: skor tertinggi, lalu popularitas, lalu id terkecil (deterministik).
6. **Alasan**: disusun dari atribut yang benar-benar cocok (jenis kulit, keluhan, kebutuhan,
   sensitivitas, tekstur, aturan admin).
7. **Fallback jujur**: bila semua skor 0 → mode `popular_fallback` (urut popularitas, tanpa
   persentase); bila tidak ada produk aktif → `no_candidate`.

Bobot dimensi diambil dari tabel `quiz_questions` (kolom `weight`) dan dapat diubah admin tanpa
mengubah kode. Nilai bawaan: jenis kulit 2, keluhan 3, kebutuhan 3, sensitivitas 2, tekstur 1.

### C.4 Alur Pengguna

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant H as Halaman /kuesioner
    participant API as POST /api/assessments
    participant DB as PostgreSQL
    participant R as recommender.ts
    U->>H: Isi 5 pertanyaan, klik "Lihat rekomendasi"
    H->>API: kirim jawaban (JSON) + cookie sesi
    API->>API: cek sesi (401) & validasi jawaban (422)
    API->>DB: INSERT assessments
    API->>DB: SELECT produk aktif + pertanyaan aktif
    API->>R: recommend(produk, jawaban, pertanyaan, 3)
    R-->>API: 3 item (skor, persentase, alasan, mode)
    API->>DB: INSERT recommendations (rank, score, reasons)
    API-->>H: 201 { assessment_id, mode, items }
    H->>U: Redirect ke /hasil/{assessment_id}
```

### C.5 Halaman

| Halaman | Fungsi |
|---|---|
| `/` | Landing + katalog 24 produk, pencarian, filter kategori & jenis kulit |
| `/produk/[id]` | Detail produk: gambar, harga, deskripsi, manfaat, jenis kulit, bahan |
| `/kuesioner` | Kuesioner dinamis 5 langkah dengan progress bar |
| `/hasil/[id]` | Ringkasan jawaban + 3 rekomendasi + kecocokan + alasan + panduan rutinitas pagi/malam |
| `/riwayat` | Daftar hasil milik pengguna (terbaru di atas) + panel perbandingan dua hasil |
| `/login`, `/register` | Autentikasi dengan layout split-screen |
| `/admin` | Dashboard statistik dari database |
| `/admin/katalog` | Katalog tampilan admin |
| `/admin/produk` | CRUD produk, pencarian/filter, unggah gambar |
| `/admin/kuesioner` | CRUD pertanyaan, pilihan, urutan, dimensi & bobot |
| `/admin/aturan` | CRUD aturan prioritas produk + pemilih produk terkait |

---

## D. Implementasi

### D.1 Fitur yang Berjalan

- **Katalog & detail** — 24 produk Emina, gambar packshot resmi, harga Rupiah, filter dan pencarian.
- **Kuesioner dinamis** — 5 pertanyaan (termasuk sensitivitas); pertanyaan, pilihan, urutan,
  dimensi, dan bobot dibaca dari database; validasi jumlah pilihan dan nilai yang sah.
- **Rekomendasi** — top-3 deterministik, persentase kecocokan, alasan per produk, dan fallback yang
  jujur.
- **Rutinitas pagi/malam** — urutan berdasarkan kategori; memakai produk hasil kuesioner dan
  pelengkap dari database yang tetap lolos filter jenis kulit.
- **Riwayat** — hasil tersimpan per pengguna, detail dapat dibuka kembali, dan dua hasil dapat
  dibandingkan tanpa klaim medis.
- **Autentikasi** — register, login, logout, sesi JWT di cookie HttpOnly; halaman terlindungi.
- **Admin** — dashboard (produk, pengguna, kuesioner, rekomendasi, grafik 7 hari), CRUD produk,
  unggah gambar (PNG/JPG/WEBP maks. 2 MB) atau memakai URL, pengelolaan kuesioner, serta
  **pengelolaan aturan prioritas produk** dengan pemilih produk.
- **Tampilan** — desain “playful beauty editorial” Emina, responsif, loading/empty/error state,
  notifikasi sukses, dan konfirmasi hapus.

### D.2 Keamanan yang Diuji

- Password di-hash **bcryptjs** (10 rounds); API tidak pernah mengembalikan `password_hash`.
- Sesi **JWT HS256** di cookie `sm_session` (`HttpOnly`, `SameSite=Lax`, 7 hari).
- Endpoint admin memakai `requireAdmin()` → **401/403**; data assessment dicek kepemilikannya.
- Semua input divalidasi di server (**422** dengan pesan jelas).
- Query SQL memakai tagged template (parameterized); tidak ada penyambungan string SQL dari input.
- Unggah gambar dibatasi tipe dan ukuran; nama file dibuat acak (UUID).
- Rahasia hanya di `.env.local` (tidak di-commit).

### D.3 Bukti Tampilan

Tangkapan layar tersedia di `docs/screenshots/`. Daftar tangkapan yang disarankan untuk laporan ada
di `docs/SCREENSHOT.md`.

### D.4 Cara Menjalankan & Reproduksi

```powershell
npm install
npm run db:init        # buat ulang tabel + seed 24 produk, 2 akun demo, 5 pertanyaan, 4 aturan
npm run dev            # http://localhost:3000
```

Untuk database yang sudah berisi data, gunakan migrasi aman (tanpa menghapus data):

```powershell
npm run db:migrate
```

Perintah verifikasi:

```powershell
npm run typecheck
npm run lint
npm run build
npm run eval
npm run db:products    # sinkronkan ulang produk tanpa menghapus data lain
```

Akun demo: `admin@skinmatch.demo` / `admin1234` dan `user@skinmatch.demo` / `user1234`.

---

## E. Evaluasi Fitur AI

### E.1 Metode

- Profil uji dibangkitkan dari katalog dan kuesioner saat ini: **5 jenis kulit × 4 kebutuhan = 20
  profil**. Setiap profil memakai keluhan kosong dan tekstur “tidak ada preferensi” agar fokus pada
  dua dimensi utama.
- **Label relevan**: produk aktif yang cocok untuk jenis kulit **dan** kebutuhan tersebut.
- Metrik: **precision@3** (proporsi 3 rekomendasi yang relevan) dan **recall@3** (proporsi produk
  relevan yang berhasil masuk top-3).
- Baseline non-AI: filter wajib yang sama, lalu urutkan popularitas.
- Model dan baseline memakai fungsi `passesHardFilter` yang sama; skrip evaluasi memanggil fungsi
  `recommend` yang sama dengan API.

### E.2 Hasil (output nyata `npm run eval`, 24 produk)

```text
Jumlah profil uji     : 20 (kombinasi jenis kulit × kebutuhan)
Jumlah produk katalog : 24
Jumlah aturan bonus   : 4
Profil dinilai        : 20

Model (rule-based)  precision@3 = 0.967   recall@3 = 0.445   hard-filter pass = 100.0%
Baseline (populer)  precision@3 = 0.400   recall@3 = 0.174
Fallback (popular_fallback): 0 dari 20 profil
Semua item lolos hard filter di tiap profil: YA
Hasil deterministik (dua kali jalan sama): YA

--- Ringkasan per jenis kulit ---
jenis kulit     n   model P@3   base P@3   model R@3   base R@3
normal          4      1.000      0.333      0.540      0.110
dry             4      0.833      0.417      0.669      0.362
oily            4      1.000      0.417      0.325      0.131
combination     4      1.000      0.417      0.291      0.116
sensitive       4      1.000      0.417      0.401      0.148

Target precision@3 >= 0.80 : 0.967 -> TERCAPAI
Model > baseline           : 0.967 vs 0.400 -> YA
```

### E.3 Pembahasan & Analisis Kesalahan

- **Precision tinggi** karena skor kebutuhan dan jenis kulit mendominasi, sehingga produk yang
  masuk top-3 hampir selalu relevan menurut label.
- **Recall lebih rendah** wajar karena satu kombinasi jenis kulit × kebutuhan bisa punya banyak
  produk relevan (mis. semua pelembap untuk kulit kering), sedangkan sistem hanya mengambil 3.
- **Kombinasi kulit kering** memiliki precision 0.833: sebagian produk relevan kalah skor karena
  tekstur/keluhan tidak dipakai pada profil uji, sehingga urutan tiga teratas bisa berbeda.
- **Tidak ada fallback** pada 20 profil: setiap kombinasi selalu menemukan produk dengan skor > 0.

### E.4 Ancaman terhadap Validitas

- Label relevan dibangun dari atribut produk yang sama dengan yang dipakai model → evaluasi
  mengukur **konsistensi internal**, bukan kepuasan pengguna nyata.
- Katalog hanya 24 produk; hasil bisa berubah bila produk/kategori ditambah.
- Profil uji tidak menyertakan keluhan dan tekstur, sehingga belum mengukur performa penuh fitur.
- Atribut katalog (jenis kulit, keluhan, kebutuhan) adalah hasil kurasi, bukan data resmi produsen.

---

## F. Dampak Bisnis dan KPI

### F.1 KPI yang Sudah Terukur (bukan asumsi)

| KPI | Hasil |
|---|---|
| precision@3 vs baseline | 0.967 vs 0.400 |
| recall@3 vs baseline | 0.445 vs 0.174 |
| Hard-filter pass | 100% |
| Fallback | 0 dari 20 profil |
| Build & lint | Lulus (29 route) |
| Rutinitas & perbandingan | Diuji lewat API dan browser |
| Overflow horizontal | Tidak ada pada viewport 390px dan desktop |

### F.2 KPI Bisnis: Rumus & Skenario (ASUMSI)

| KPI | Rumus | Skenario konservatif |
|---|---|---|
| Waktu memilih | waktu selesai − waktu mulai | turun dari 10 menit ke 2 menit |
| Conversion ke detail produk | klik detail ÷ sesi kuesioner | 35% |
| Pengurangan pertanyaan CS | pertanyaan “cocok untukku?” ÷ total | −20% |
| Kepuasan pengguna | survei 1–5 (bukan rating di aplikasi) | 4,2 (belum diukur) |

Semua angka pada tabel ini adalah **skenario**, bukan hasil pengukuran.

### F.3 Rencana Pengukuran Pilot (2 minggu)

1. Rekrut 20–30 responden (mahasiswa, pengguna produk Emina).
2. Bandingkan kelompok memakai kuesioner vs katalog biasa: waktu memilih, klik detail, dan
   penilaian kecocokan 1–5.
3. Catat pertanyaan yang paling sering muncul untuk perbaikan pilihan kuesioner.
4. Jangan mengumpulkan data pribadi sensitif; gunakan kode responden.

---

## G. Etika, Privasi, dan Keterbatasan

- **Bukan diagnosis medis.** Hasil adalah panduan kosmetik; keluhan kulit berat sebaiknya
  dikonsultasikan ke dokter.
- **Tidak terafiliasi** dengan Emina/Paragon. Nama, harga, dan foto produk dipakai sebagai materi
  katalog prototipe akademik; hak gambar tetap milik Emina.
- **Data pengguna** hanya email + nama + hash password. Tidak ada data sensitif; akun demo memakai
  email fiktif.
- **Atribut produk** (jenis kulit, keluhan, kebutuhan, tekstur, popularitas) adalah data olahan
  untuk demo, bukan klaim resmi.
- **Keterbatasan:** katalog belum lengkap, belum ada analisis foto, belum ada pembayaran, dan
  evaluasi belum melibatkan pengguna nyata.

---

## H. Kesimpulan

Emina × SkinMatch menunjukkan bahwa masalah pemilihan skincare bisa didekati dengan sistem
rekomendasi sederhana yang **deterministik, dapat dijelaskan, dan dapat dikelola admin**. Dengan 5
pertanyaan (termasuk sensitivitas) dan 24 produk nyata, model aturan berbobot mencapai precision@3
0.967 pada 20 profil uji, jauh di atas baseline popularitas 0.400. Alasan per produk, rutinitas
pagi/malam, riwayat, perbandingan, dan aturan prioritas admin membuat hasil tidak hanya berupa
daftar produk, tetapi panduan yang bisa ditindaklanjuti. Keterbatasan utama bukan pada akurasi
internal, melainkan pada validasi ke pengguna nyata dan kelengkapan katalog.

---

## Lampiran

### L.1 Perintah & Bukti

```text
npm run typecheck  -> exit 0
npm run lint       -> exit 0
npm run build      -> Compiled successfully (29 route)
npm run eval       -> precision@3 0.967, recall@3 0.445, baseline 0.400/0.174
npm run db:products-> 12 baru, 12 diperbarui, total 24
GET /api/products  -> 24 produk
GET /api/quiz-questions -> 5 pertanyaan
GET /api/admin/rules    -> 4 aturan
Database           -> 3 pengguna, 24 produk, 5 pertanyaan, 8 kuesioner, 24 rekomendasi, 4 aturan
```

### L.2 Riwayat Commit (Git lokal, ringkas)

```text
a3bcaa0 feat: halaman admin untuk mengelola aturan rekomendasi
5adf041 feat: bandingkan dua hasil kuesioner di halaman riwayat
4ac6c69 feat: perbarui halaman riwayat dengan detail profil dan empty state
7f25bfb feat: panduan rutinitas skincare pagi dan malam
6864fa7 feat: kartu hasil rekomendasi dengan alasan dan manfaat produk
733b21f feat: tambah pertanyaan sensitivitas dan aturan rekomendasi admin
be78c5d docs: selaraskan seluruh dokumen dengan implementasi Emina
e9327d5 fix: sajikan packshot langsung agar latar putih menyatu dengan kartu
58429e8 feat: tambah 12 produk resmi Emina dan sinkronisasi katalog
```

### L.3 File Penting

| File | Fungsi |
|---|---|
| `src/lib/recommender.ts` | Mesin rekomendasi aturan berbobot + bonus aturan admin |
| `src/lib/rules.ts` | Memuat aturan rekomendasi dari database |
| `src/lib/routine.ts` | Menyusun rutinitas pagi/malam dari produk di database |
| `src/lib/quiz-config.ts` | Membaca pertanyaan & menurunkan profil dari jawaban |
| `data/products.json` | 24 produk Emina + atribut katalog |
| `data/quiz-questions.json` | 5 pertanyaan kuesioner bawaan |
| `data/recommendation-rules.json` | 4 aturan prioritas bawaan |
| `db/schema.sql` | Skema 8 tabel |
| `scripts/init-db.mjs` | Seed database (destruktif) |
| `scripts/migrate-features.mjs` | Migrasi aman untuk fitur baru |
| `scripts/sync-products.mjs` | Sinkronisasi produk tanpa menghapus data lain |
| `scripts/eval-recommender.ts` | Evaluasi precision/recall vs baseline |
| `docs/PENGUJIAN.md` | Catatan pengujian black-box |

### L.4 Daftar Pustaka

1. Emina Cosmetics. *Tentang Kami*. <https://www.eminacosmetics.com/tentang-kami>
2. Emina Cosmetics. *Katalog Produk*. <https://www.eminacosmetics.com/id>
3. Kompas.com. *Emina, Produk Kecantikan yang Praktis, Ringan dan Menggemaskan* (14 Maret 2015).
   <https://lifestyle.kompas.com/read/2015/03/14/090000920/Emina.Produk.Kecantikan.yang.Praktis.Ringan.dan.Menggemaskan>
4. Paragon Technology and Innovation. <https://www.paragon-innovation.com/>
5. Next.js Documentation. <https://nextjs.org/docs>
6. PostgreSQL Documentation. <https://www.postgresql.org/docs/>
