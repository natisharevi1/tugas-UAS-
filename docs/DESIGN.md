# DESIGN — Emina × SkinMatch

| Item | Isi |
|---|---|
| Versi | 2.0 (Emina × SkinMatch) |
| Tanggal | 25 Desember 2026 |
| Pasangan dokumen | `docs/PRD.md`, `docs/LAPORAN.md` |
| Status | Diimplementasikan & diuji lokal; deploy belum dilakukan (menunggu akun). |

---

## 1. Arsitektur Sistem

Satu proyek **Next.js (full-stack)**:

- **Frontend**: halaman React (TypeScript) + Tailwind CSS. Halaman memanggil API lewat `fetch`
  sehingga alurnya mudah dijelaskan: browser → API → database.
- **Backend**: *Route Handlers* Next.js di `src/app/api/**/route.ts`. Validasi, aturan role, dan
  query SQL berada di sini.
- **Database**: PostgreSQL. Driver **`postgres`** (postgres.js) dengan *tagged template*
  ``sql`...` `` (otomatis parameterized → aman dari SQL injection). Koneksi diatur lewat
  `DATABASE_URL` (+ `DATABASE_SSL=true` untuk cloud), sehingga Postgres lokal dan Neon memakai kode
  yang sama.
- **AI**: modul fungsi murni `src/lib/recommender.ts` (aturan berbobot), dipanggil API dan skrip
  evaluasi. Tidak ada API berbayar, tidak ada panggilan model luar, dan tidak ada unsur acak.

```mermaid
flowchart TB
    B["Browser: Pengguna / Admin"] --> P["Halaman React (Next.js)"]
    P -->|"fetch JSON /api/..."| A["Route Handlers /api/*"]
    A --> AU["src/lib/auth.ts: sesi, hash, cek role"]
    A --> RE["src/lib/recommender.ts: aturan berbobot"]
    A --> DB[("PostgreSQL (lokal / Neon)")]
    AU --> DB
    RE -.->|"menerima daftar produk & pertanyaan"| A
    EV["scripts/eval-recommender.ts (npm run eval)"] --> RE
    EV --> D2["data/products.json + data/quiz-questions.json"]
```

### Alur utama: submit kuesioner

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant H as Halaman /kuesioner
    participant API as POST /api/assessments
    participant DB as PostgreSQL
    participant R as recommender.ts
    U->>H: Isi 4 pertanyaan, klik "Lihat rekomendasi"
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

---

## 2. Tech Stack dan Alasan

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa | TypeScript | Satu bahasa untuk frontend + backend; error ketahuan lebih awal |
| Framework | Next.js 16 (App Router) | Satu proyek berisi halaman + API; mudah di-deploy |
| UI | Tailwind CSS v4 | Cepat membuat tampilan rapi & responsif |
| Ikon | Lucide React | Ikon konsisten, ringan, tanpa aset tambahan |
| Database | PostgreSQL (lokal saat dev; Neon free tier saat deploy) | SQL standar; driver sama untuk lokal & cloud |
| Driver DB | `postgres` (postgres.js) | Tagged template = parameterized query; cocok untuk pooler |
| Hash password | `bcryptjs` | Murni JavaScript; standar untuk hash password |
| Sesi | `jose` (JWT HS256 di cookie HttpOnly) | Tidak perlu tabel sesi; cookie tidak bisa dibaca JavaScript |
| Validasi | fungsi manual di `src/lib/validation.ts` | Dependency minimal, aturan terlihat jelas |
| Evaluasi AI | `tsx` (devDependency) | Menjalankan `npm run eval` tanpa build |
| Hosting | Vercel + Neon | Gratis untuk prototipe; dicek ulang saat deploy |

**Catatan lingkungan:** Node.js v26.15.1, Git 2.56.1, dan PostgreSQL 18.7 dijalankan portable di
`%TEMP%\opencode\tools` (database `postgres`, port `55432`, user `postgres`, tanpa password — hanya
untuk pengembangan).

---

## 3. Struktur Folder

```text
loreal-skinmatch/                 # nama folder lama, isi sudah Emina × SkinMatch
├─ AGENTS.md
├─ README.md
├─ package.json
├─ .env.example                 # hanya NAMA variabel
├─ .env.local                   # rahasia asli (TIDAK di-commit)
├─ db/
│  └─ schema.sql                # CREATE TABLE, constraint, index (DROP + CREATE ulang)
├─ data/
│  ├─ products.json             # 24 produk Emina + atribut katalog
│  ├─ quiz-questions.json       # 4 pertanyaan kuesioner bawaan
│  └─ eval_profiles.json        # profil uji lama (tidak dipakai skrip evaluasi saat ini)
├─ public/
│  └─ products/                 # packshot resmi Emina
├─ scripts/
│  ├─ init-db.mjs               # buat tabel + seed (destruktif)
│  ├─ sync-products.mjs         # upsert produk tanpa menghapus data lain
│  └─ eval-recommender.ts       # precision@3, recall@3, baseline
├─ docs/
│  ├─ PRD.md  DESIGN.md  RENCANA.md  AGENT_LOG.md
│  ├─ PENGUJIAN.md  LAPORAN.md  SCREENSHOT.md  SLIDE.md  DEPLOY.md
│  └─ screenshots/
└─ src/
   ├─ app/
   │  ├─ layout.tsx  globals.css
   │  ├─ (site)/
   │  │  ├─ page.tsx                 # landing + katalog
   │  │  ├─ produk/page.tsx          # redirect ke katalog
   │  │  ├─ produk/[id]/page.tsx     # detail produk
   │  │  ├─ kuesioner/page.tsx
   │  │  ├─ hasil/[id]/page.tsx
   │  │  ├─ riwayat/page.tsx
   │  │  ├─ login/page.tsx
   │  │  └─ register/page.tsx
   │  ├─ quiz/page.tsx               # redirect ke /kuesioner
   │  ├─ admin/
   │  │  ├─ page.tsx                 # dashboard
   │  │  ├─ katalog/page.tsx
   │  │  ├─ produk/page.tsx
   │  │  └─ kuesioner/page.tsx
   │  └─ api/                        # route handler JSON
   ├─ components/                    # Navbar, Footer, ProductCard, Alert, EmptyState, AdminProductForm
   └─ lib/                           # api, auth, db, labels, quiz-config, recommender, types, useQuizQuestions, validation
```

---

## 4. ERD (Database)

```mermaid
erDiagram
    users ||--o{ assessments : "membuat"
    users ||--o{ feedback : "memberi"
    assessments ||--o{ recommendations : "berisi"
    assessments ||--o{ feedback : "dinilai"
    products ||--o{ recommendations : "direkomendasikan"
    products ||--o{ feedback : "dinilai"

    users {
        int id PK
        text name
        text email
        text password_hash
        text role
        timestamptz created_at
    }
    products {
        int id PK
        text name
        text brand
        text category
        int price
        text description
        text_array benefits
        text_array skin_types
        text_array concerns
        text_array needs
        text_array ingredients
        text texture
        bool fragrance_free
        bool alcohol_free
        int popularity
        text image_url
        bool is_active
    }
    quiz_questions {
        text key PK
        int step
        text title
        text help
        text type
        text dimension
        int weight
        int max_select
        jsonb options
        bool is_active
    }
    assessments {
        int id PK
        int user_id FK
        jsonb answers
        text result_mode
        timestamptz created_at
    }
    recommendations {
        int id PK
        int assessment_id FK
        int product_id FK
        float score
        int rank
        text_array reasons
    }
    feedback {
        int id PK
        int assessment_id FK
        int user_id FK
        int product_id FK
        int rating
    }
```

### 4.1 Enum & Aturan

| Kolom | Nilai sah |
|---|---|
| `products.category` | `cleanser`, `toner`, `serum`, `moisturizer`, `sunscreen`, `treatment` |
| `products.texture` | `light`, `gel`, `cream`, `rich` |
| `quiz_questions.type` | `single`, `multi` |
| `quiz_questions.dimension` | `skin_type`, `concern`, `need`, `texture`, `info` |
| `assessments.result_mode` | `rule_match`, `cosine` (warisan), `popular_fallback`, `no_candidate` |
| `users.role` | `user`, `admin` |

Aturan tambahan:

- `recommendations` unik per `(assessment_id, product_id)` dan `(assessment_id, rank)`.
- `feedback` dipertahankan di skema, tetapi **tidak dipakai** di UI/API versi ini.
- `quiz_questions.options` berisi array `{ value, label, hint? }`; nilai harus termasuk nilai sah
  dimensi (divalidasi di server).
- `assessments.answers` menyimpan jawaban mentah; kolom ringkasan lama dipertahankan agar riwayat
  lama tetap tampil.

---

## 5. Kontrak API

Semua respons sukses berupa JSON data; kegagalan `{ "error": "..." }`.

| Method & path | Akses | Fungsi |
|---|---|---|
| `GET /api/products?category=&skin=` | Publik | Daftar produk aktif (filter opsional) |
| `GET /api/quiz-questions` | Publik | Pertanyaan kuesioner aktif, urut `step` |
| `POST /api/auth/register` | Publik | Daftar akun (nama, email, password) |
| `POST /api/auth/login` | Publik | Login, set cookie `sm_session` |
| `POST /api/auth/logout` | Publik | Hapus cookie sesi |
| `GET /api/auth/me` | Publik | Profil sesi saat ini atau 401 |
| `POST /api/assessments` | Pengguna | Simpan jawaban + hitung 3 rekomendasi |
| `GET /api/assessments` | Pengguna | Riwayat milik sendiri |
| `GET /api/assessments/[id]` | Pemilik | Detail hasil + rekomendasi |
| `GET/POST /api/admin/products` | Admin | Daftar semua produk / tambah produk |
| `PATCH/DELETE /api/admin/products/[id]` | Admin | Ubah / hapus produk |
| `GET /api/admin/quiz-questions` | Admin | Semua pertanyaan |
| `POST /api/admin/quiz-questions` | Admin | Tambah pertanyaan |
| `PUT /api/admin/quiz-questions` | Admin | Ubah urutan pertanyaan |
| `PATCH/DELETE /api/admin/quiz-questions/[key]` | Admin | Ubah / hapus pertanyaan |
| `POST /api/admin/upload` | Admin | Unggah gambar (PNG/JPG/WEBP, maks. 2 MB) |
| `GET /api/admin/dashboard` | Admin | Statistik, aktivitas 7 hari, top produk |
| `GET /api/uploads/[file]` | Publik | Menyajikan file unggahan |

Kode status: **200** sukses, **201** dibuat, **401** belum login, **403** bukan pemilik/admin,
**404** tidak ditemukan, **422** validasi gagal, **500** error server (pesan umum).

---

## 6. Halaman & Bahasa Visual

### 6.1 Peta halaman

| Halaman | Isi utama |
|---|---|
| `/` | Hero “Kenali kulitmu. Temukan skincare-mu.”, 24 kartu produk, pencarian, filter kategori & jenis kulit |
| `/produk/[id]` | Gambar besar, harga, deskripsi, manfaat, jenis kulit, bahan, tombol kembali |
| `/kuesioner` | Progress bar, satu pertanyaan per langkah, pilihan dengan hint, validasi |
| `/hasil/[id]` | Ringkasan jawaban, 3 kartu rekomendasi + persentase + alasan, disclaimer |
| `/riwayat` | Daftar hasil terbaru di atas, jumlah produk, tautan detail |
| `/login`, `/register` | Layout split-screen: panel cerita brand + formulir |
| `/admin` | 4 kartu statistik, grafik aktivitas 7 hari, top 5 produk, aktivitas terbaru |
| `/admin/katalog` | Katalog versi admin + ringkasan status |
| `/admin/produk` | Tabel produk, pencarian/filter, tambah/ubah/hapus |
| `/admin/kuesioner` | Tabel pertanyaan, editor pilihan, urutan, dimensi & bobot |

### 6.2 Bahasa visual (Emina)

- **Palet:** latar `#FFF8F5`, pink lembut `#F8DCE6`, rose `#E97B9D`, lavender `#DCD3F2`, teks
  `#342C35`.
- **Tipografi:** Poppins untuk judul, Inter untuk teks isi.
- **Bentuk:** radius 12–16px, bayangan halus, kartu putih di atas latar krem-pink.
- **Gaya:** “playful beauty editorial” — ceria, feminin, muda; tanpa gradasi neon, tanpa animasi
  berlebihan, tanpa emoji di UI.
- **Gambar produk:** packshot resmi dengan latar putih; disajikan langsung (tanpa optimizer) agar
  putih menyatu dengan kartu.

---

## 7. Navigasi & Pembatasan Halaman

| Halaman | Tamu | Pengguna | Admin |
|---|---|---|---|
| Katalog, detail produk | ✅ | ✅ | ✅ |
| Login/register | ✅ | redirect | redirect |
| Kuesioner, hasil, riwayat | redirect login | ✅ | pesan “Admin tidak mengisi kuesioner” |
| `/admin/**` | redirect login | pesan “Hanya admin” | ✅ |

Pembatasan ditegakkan di server untuk API; UI hanya menyembunyikan menu sebagai lapisan tambahan.

---

## 8. Desain Fitur AI (Sistem Rekomendasi)

### 8.1 Ringkasan

Masukan: jawaban kuesioner. Keluaran: maksimal 3 produk, masing-masing dengan skor 0–1,
persentase kecocokan, dan alasan. Semua perhitungan deterministik dan hanya memakai atribut produk
di database.

### 8.2 Peta nilai → label

| Dimensi | Nilai |
|---|---|
| Jenis kulit | `normal`, `dry`, `oily`, `combination`, `sensitive` |
| Keluhan | `acne`, `dullness`, `dryness`, `oiliness`, `aging`, `dark_spots`, `redness`, `pores` |
| Kebutuhan | `moisturizing`, `brightening`, `oil_control`, `acne_care`, `soothing`, `protection` |
| Tekstur | `light`, `gel`, `cream`, `rich`, `any` |

Label Bahasa Indonesia ada di `src/lib/labels.ts`.

### 8.3 Langkah algoritma

1. **Filter wajib** — produk aktif dan (bila jenis kulit diketahui) `skin_types` memuat jenis kulit
   pengguna. Bila hasil filter kosong, pakai seluruh produk aktif (agar tidak terjadi hasil kosong).
2. **Skor mentah**:

   ```text
   skor = 2·[jenis kulit cocok]
        + 3·Σ[keluhan cocok]        (maks. 3 keluhan)
        + 3·[kebutuhan cocok]
        + 1·[tekstur cocok]
        + 0,5·[sensitif tinggi dan bebas parfum]
   ```

   Bobot diambil dari `quiz_questions.weight` per dimensi (dapat diubah admin).
3. **Normalisasi** — `skor / skor_maksimum_profil`, dibatasi 0–1, lalu dibulatkan menjadi persentase.
4. **Urutan** — skor turun, lalu popularitas turun, lalu id naik.
5. **Alasan** — kalimat dari atribut yang cocok (maks. 4): jenis kulit, keluhan, kebutuhan, tekstur,
   bebas parfum.
6. **Fallback** — semua skor 0 → `popular_fallback` (urut popularitas, tanpa persentase); tidak ada
   produk aktif → `no_candidate`.

### 8.4 Kenapa aturan berbobot, bukan cosine?

- Setiap keputusan bisa dijelaskan ke pengguna dan dosen: “cocok karena kulit berminyak dan
  kebutuhan mengontrol minyak”.
- Tidak membutuhkan vektor latih atau data historis.
- Bobot dapat diubah admin lewat UI tanpa mengubah kode.
- Deterministik: input sama → output sama (tidak ada `Math.random()`).

### 8.5 Evaluasi

`npm run eval` membangkitkan **20 profil** (5 jenis kulit × 4 kebutuhan), memberi label relevan
(produk yang cocok jenis kulit **dan** kebutuhan), lalu membandingkan model dengan baseline
popularitas memakai filter wajib yang sama.

Hasil (24 produk): **precision@3 0.967**, **recall@3 0.445**, baseline **0.400 / 0.174**,
hard-filter pass **100%**, fallback **0/20**, deterministik **YA**. Detail di `docs/PENGUJIAN.md`.

### 8.6 Contoh perhitungan (ilustrasi)

Profil: kulit berminyak, keluhan jerawat + minyak berlebih, kebutuhan `acne_care`, tekstur `gel`.
Untuk produk yang cocok di keempat dimensi: `2 + 3 + 3 + 3 + 1 = 12`; skor maksimum `2 + 6 + 3 + 1
+ 0,5 = 12,5`; kecocokan `12 / 12,5 = 96%`.

---

## 9. Keamanan dan Privasi

- Password **bcryptjs 10 rounds**; API tidak pernah mengembalikan hash.
- Cookie `sm_session`: JWT HS256, `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` di produksi,
  berlaku 7 hari.
- `SESSION_SECRET` minimal 32 karakter, hanya di `.env.local`/environment.
- Otorisasi server: `requireUser`, `requireAdmin`, cek kepemilikan assessment.
- Validasi semua input (422); pesan error tidak membocorkan detail SQL/stack trace.
- Query parameterized; tidak ada `dangerouslySetInnerHTML`.
- Unggah gambar: tipe MIME diizinkan, maks. 2 MB, nama file UUID.
- Data pribadi: hanya nama/email/hash; akun demo memakai email fiktif.

---

## 10. Penanganan Error, Loading, dan Empty State

| Kondisi | Perilaku |
|---|---|
| Memuat data | Skeleton/spinner dan teks “Memuat…” pada katalog, riwayat, dashboard |
| Katalog kosong | `EmptyState` dengan ajakan mengubah filter |
| Riwayat kosong | Penjelasan + tombol “Mulai kuesioner” |
| Gagal fetch | `Alert` merah dengan tombol coba lagi |
| Validasi form | Pesan per kolom, fokus ke kolom pertama yang bermasalah |
| Sukses simpan/hapus | Notifikasi hijau singkat |
| Hapus produk/pertanyaan | Dialog konfirmasi sebelum eksekusi |
| Gambar gagal | Placeholder ikon, bukan kotak rusak |

---

## 11. Keputusan Desain dan Trade-off

| Keputusan | Alasan | Konsekuensi |
|---|---|---|
| Aturan berbobot, bukan cosine | Mudah dijelaskan & deterministik | Tidak belajar dari perilaku pengguna |
| Kuesioner disimpan di database | Admin bisa ubah tanpa deploy | Perlu validasi nilai per dimensi |
| Packshot disajikan langsung | Latar putih tetap murni | Tidak ada resize otomatis |
| Upload lokal `public/products` | Sederhana untuk dev | Di Vercel folder sementara → gunakan URL gambar |
| `feedback` dipertahankan | Menghindari migrasi data lama | Tidak dipakai di UI (bisa membingungkan) |
| 24 produk | Cukup untuk demo & evaluasi | Belum seluruh katalog Emina |

---

## 12. Rencana Pengujian (ringkas)

1. **Build & statik** — `typecheck`, `lint`, `build` (28 route).
2. **API black-box** — auth, produk, kuesioner, assessment, admin CRUD, upload.
3. **AI** — `npm run eval` + cek determinisme.
4. **UI** — katalog, detail, kuesioner, hasil, riwayat, login/register, admin; viewport 360px &
   desktop; tidak ada overflow horizontal.
5. **Keamanan** — akses tanpa login (401), non-admin (403), data pengguna lain (403/404), validasi
   (422).

Detail langkah dan bukti ada di `docs/PENGUJIAN.md`.
