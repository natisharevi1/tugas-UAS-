# DESIGN — SkinMatch L'Oréal

| Item | Isi |
|---|---|
| Versi | 1.1 (Tahap 3 — Implementasi) |
| Tanggal | 2026-12-24 |
| Pasangan dokumen | `docs/PRD.md` |
| Status | Diimplementasikan & diuji lokal; deploy belum dilakukan (menunggu akun). |

---

## 1. Arsitektur Sistem

Satu proyek **Next.js (full-stack)**:

- **Frontend**: halaman React (TypeScript) + Tailwind CSS. Semua halaman adalah *client component*
  yang memanggil API memakai `fetch`. (Alasan: alur mudah dijelaskan — browser → API → database,
  mirip pola frontend/backend terpisah tetapi satu repo.)
- **Backend**: *Route Handlers* Next.js di `src/app/api/**/route.ts`. Semua validasi, aturan role,
  dan query SQL ada di sini.
- **Database**: PostgreSQL. Driver **`postgres`** (postgres.js) dengan *tagged template*
  `sql\`...\`` (otomatis parameterized → aman dari SQL injection). Koneksi diatur lewat
  `DATABASE_URL` (+ `DATABASE_SSL=true` untuk cloud). Dipakai untuk PostgreSQL lokal saat
  pengembangan dan Neon (atau Postgres cloud lain) saat deploy — kode aplikasi tidak berubah.
  *Catatan perubahan dari rancangan awal:* rencana awal memakai `@neondatabase/serverless`;
  diganti ke `postgres` agar satu driver bisa dipakai untuk Postgres lokal (portable, tanpa akun)
  maupun Neon, dengan sintaks tagged template yang sama.
- **AI**: modul fungsi murni `src/lib/recommender.ts` (cosine similarity), dipanggil API dan
  skrip evaluasi. Tidak ada API berbayar, tidak ada panggilan jaringan ke model luar.

```mermaid
flowchart TB
    B["Browser: Pengguna / Admin"] --> P["Halaman React (Next.js)"]
    P -->|"fetch JSON /api/..."| A["Route Handlers /api/*"]
    A --> AU["src/lib/auth.ts: sesi, hash, cek role"]
    A --> RE["src/lib/recommender.ts: cosine similarity"]
    A --> DB[("PostgreSQL (lokal / Neon)")]
    AU --> DB
    RE -.->|"menerima daftar produk dari API"| A
    EV["scripts/eval-recommender.ts (npm run eval)"] --> RE
    EV --> D2["data/eval_profiles.json + data/products.json"]
```

### Alur utama: submit kuesioner

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant H as Halaman /quiz
    participant API as POST /api/assessments
    participant DB as PostgreSQL
    participant R as recommender.ts
    U->>H: Isi 7 pertanyaan, klik "Lihat rekomendasi"
    H->>API: kirim jawaban (JSON) + cookie sesi
    API->>API: cek sesi (401 bila belum login) & validasi jawaban (422 bila salah)
    API->>DB: INSERT assessments
    API->>DB: SELECT produk aktif
    API->>R: rekomendasikan(produk, jawaban, 3)
    R-->>API: 3 item (skor, alasan, mode) atau no_candidate
    API->>DB: INSERT recommendations (rank, score, reasons)
    API-->>H: 201 { assessment_id, mode, items }
    H->>U: Redirect ke /hasil/{assessment_id}
```

---

## 2. Tech Stack dan Alasan

| Lapisan | Pilihan | Alasan (untuk pemula, 1 hari, gratis) |
|---|---|---|
| Bahasa | TypeScript | Satu bahasa untuk frontend + backend; error ketahuan lebih awal |
| Framework | Next.js (App Router) | Satu proyek berisi halaman + API; deploy ke Vercel sangat mudah |
| UI | Tailwind CSS | Cepat membuat tampilan rapi & responsif tanpa file CSS besar |
| Database | PostgreSQL (lokal saat dev; Neon free tier saat deploy) | SQL standar; driver yang sama untuk lokal & online; saat dev tidak perlu akun cloud |
| Driver DB | `postgres` (postgres.js) | Tagged template = parameterized query; `prepare: false` agar kompatibel dengan connection pooler Neon; bisa untuk Postgres lokal & cloud |
| Hash password | `bcryptjs` | Murni JavaScript (tidak perlu compiler di Windows); standar untuk hash password |
| Sesi | `jose` (JWT HS256 di cookie HttpOnly) | Tidak perlu tabel sesi; cookie tidak bisa dibaca JavaScript di browser |
| Validasi | fungsi manual di `src/lib/validation.ts` | Jumlah dependency minimal, aturan validasi terlihat jelas |
| Evaluasi AI | `tsx` (devDependency) | Menjalankan skrip TypeScript `npm run eval` tanpa build |
| Hosting | Vercel (Hobby/free) + Neon (free) | Keduanya gratis, tanpa kartu kredit saat rencana disusun; **dicek ulang saat deploy** |

**Catatan lingkungan saat Tahap 3:** Node.js (v26.15.1, LTS), Git (2.56.1) dipasang sebagai
zip portable, dan PostgreSQL 18.7 portable dijalankan lokal di port `55432` (database `postgres`,
user `postgres`, tanpa password — hanya untuk pengembangan). Semua alat portable berada di folder
sementara `%TEMP%\opencode\tools` di komputer kampus; jika folder itu terhapus, pasang ulang atau
pakai Neon gratis lalu isi `DATABASE_URL` di `.env.local`.

---

## 3. Struktur Folder

```text
loreal-skinmatch/
├─ AGENTS.md
├─ README.md
├─ package.json
├─ .gitignore
├─ .env.example              # hanya NAMA variabel, tanpa nilai rahasia
├─ .env.local                # rahasia asli (TIDAK di-commit)
├─ db/
│  └─ schema.sql             # CREATE TABLE, constraint, index (DROP + CREATE ulang)
├─ data/
│  ├─ products.json          # 24 produk dummy (sumber seed + evaluasi)
│  └─ eval_profiles.json     # 60 profil uji dummy + produk relevan (ground truth dummy)
├─ scripts/
│  ├─ init-db.mjs            # buat tabel + seed admin, user demo, produk
│  └─ eval-recommender.ts    # npm run eval → precision@3, recall@3, baseline
├─ docs/
│  ├─ PRD.md  DESIGN.md  RENCANA.md  AGENT_LOG.md
│  ├─ PENGUJIAN.md  LAPORAN.md  SCREENSHOT.md  SLIDE.md   (diisi Tahap 4–5)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx  globals.css  page.tsx          # landing
│  │  ├─ login/page.tsx  register/page.tsx
│  │  ├─ produk/page.tsx                            # katalog publik
│  │  ├─ quiz/page.tsx                              # form kuesioner
│  │  ├─ hasil/[id]/page.tsx                        # hasil + rating
│  │  ├─ riwayat/page.tsx
│  │  ├─ admin/page.tsx                             # dashboard admin
│  │  ├─ admin/produk/page.tsx                      # CRUD produk
│  │  └─ api/
│  │     ├─ auth/register/route.ts  auth/login/route.ts
│  │     ├─ auth/logout/route.ts    auth/me/route.ts
│  │     ├─ products/route.ts
│  │     ├─ assessments/route.ts    assessments/[id]/route.ts
│  │     ├─ feedback/route.ts
│  │     └─ admin/products/route.ts  admin/products/[id]/route.ts
│  │         admin/dashboard/route.ts
│  ├─ components/            # Navbar, ProductCard, RatingStars, Alert, EmptyState, dll.
│  └─ lib/
│     ├─ db.ts               # koneksi postgres() (postgres.js), opsi SSL & pool
│     ├─ auth.ts             # hashPassword, verifyPassword, buat/baca sesi, requireUser/requireAdmin
│     ├─ validation.ts       # validasi input (quiz, produk, register, feedback)
│     ├─ labels.ts           # peta nilai enum → label Bahasa Indonesia
│     ├─ recommender.ts      # AI: vektor, cosine similarity, alasan, fallback
│     └─ types.ts            # tipe bersama (Product, QuizAnswers, RecommendationResult, ...)
```

---

## 4. ERD (Database)

```mermaid
erDiagram
    USERS ||--o{ ASSESSMENTS : "membuat"
    USERS ||--o{ FEEDBACK : "memberi"
    ASSESSMENTS ||--o{ RECOMMENDATIONS : "berisi"
    PRODUCTS ||--o{ RECOMMENDATIONS : "direkomendasikan"
    ASSESSMENTS ||--o{ FEEDBACK : "menerima"
    PRODUCTS ||--o{ FEEDBACK : "dinilai"

    USERS {
        int id PK
        text name
        text email UK
        text password_hash
        text role "user | admin"
        timestamptz created_at
    }
    PRODUCTS {
        int id PK
        text name
        text brand
        text category "cleanser | toner | serum | moisturizer | sunscreen | treatment"
        int price "Rupiah"
        text description
        text skin_types "array 5 nilai"
        text concerns "array 8 nilai"
        text ingredients "array teks"
        text texture "light | rich"
        boolean fragrance_free
        boolean alcohol_free
        int popularity "dummy, untuk baseline"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    ASSESSMENTS {
        int id PK
        int user_id FK
        text skin_type "normal | dry | oily | combination | sensitive"
        text concerns "array 1-3 nilai"
        text sensitivity "low | medium | high"
        int budget_max "null = bebas"
        text texture_pref "light | rich | any"
        boolean prefer_fragrance_free
        boolean had_irritation
        text result_mode "cosine | popular_fallback | no_candidate"
        timestamptz created_at
    }
    RECOMMENDATIONS {
        int id PK
        int assessment_id FK
        int product_id FK
        numeric score "0..1; null untuk fallback"
        int rank "1..3"
        text reasons "array teks"
    }
    FEEDBACK {
        int id PK
        int assessment_id FK
        int user_id FK
        int product_id FK
        int rating "1..5"
        timestamptz created_at
        timestamptz updated_at
    }
    QUIZ_QUESTIONS {
        text key PK "7 kunci tetap"
        int step UK
        text title
        text help
        text options "JSON: nilai + label"
        timestamptz updated_at
    }
```

> Di Mermaid, tipe `text[]` ditulis `text` agar diagram valid. Di PostgreSQL kolomnya bertipe
> **`TEXT[]`**.

### 4.1 Detail tabel & aturan

| Tabel | Kolom penting & aturan |
|---|---|
| `users` | `email` disimpan lowercase & `UNIQUE`; `password_hash` bcrypt; `role CHECK IN ('user','admin')`; API tidak pernah mengembalikan `password_hash`. |
| `products` | `price INTEGER CHECK (price > 0)`; `skin_types TEXT[] NOT NULL`; `texture CHECK IN ('light','rich')`; `is_active BOOLEAN DEFAULT true`; `popularity INTEGER DEFAULT 0` (angka dummy untuk baseline). |
| `assessments` | `concerns` panjang 1–3 (divalidasi di server); `result_mode CHECK IN ('cosine','popular_fallback','no_candidate')`; `budget_max NULL` berarti bebas. |
| `recommendations` | `UNIQUE (assessment_id, product_id)`, `UNIQUE (assessment_id, rank)`; `score NUMERIC(5,4) NULL`; FK product `ON DELETE RESTRICT`; assessment `ON DELETE CASCADE`. |
| `feedback` | `UNIQUE (assessment_id, product_id)` → kirim ulang = `UPDATE` (upsert); `rating CHECK (rating BETWEEN 1 AND 5)`; `user_id` harus pemilik assessment (dicek di API). |
| `quiz_questions` | 7 baris tetap (`key` = kunci jawaban, mis. `skin_type`); yang disimpan hanya `title`, `help`, dan `options` (JSON berisi `value` + `label`). `value` tidak boleh diubah karena dipakai validasi & AI; `step` unik 1–7. |

**Index:** `assessments(user_id, created_at DESC)`, `recommendations(product_id)`,
`feedback(product_id)`, `products(is_active)`.

**Hapus produk:** tombol hapus di admin = **nonaktifkan** (`is_active = false`) jika produk sudah
pernah direkomendasikan. Hapus permanen hanya boleh untuk produk yang belum punya referensi
(`ON DELETE RESTRICT` → API membalas 409 dengan saran nonaktifkan).

---

## 5. Kontrak API

Semua respons JSON. Error konsisten: `{ "error": "pesan untuk pengguna" }` dengan status HTTP sesuai.

| Method | Path | Akses | Input | Output / status |
|---|---|---|---|---|
| POST | `/api/auth/register` | publik | `{name, email, password}` | 201 `{user}` + set cookie; 409 email sudah dipakai; 422 validasi |
| POST | `/api/auth/login` | publik | `{email, password}` | 200 `{user}` + set cookie; 401 salah; 422 |
| POST | `/api/auth/logout` | user | – | 200 `{ok:true}`, cookie dihapus |
| GET | `/api/auth/me` | publik | – | 200 `{user}` atau 401 |
| GET | `/api/products` | publik | `?category=` opsional | 200 daftar produk **aktif** |
| POST | `/api/assessments` | user (admin ditolak 403) | jawaban kuesioner | 201 `{assessment_id, mode, items}`; 401; 403 admin; 422 |
| GET | `/api/assessments` | user | – | 200 daftar assessment milik sendiri (ringkas) |
| GET | `/api/assessments/[id]` | pemilik / admin | – | 200 detail + items + feedback; 403/404 untuk bukan pemilik |
| POST | `/api/feedback` | pemilik assessment | `{assessment_id, product_id, rating}` | 200 `{feedback}` (buat/perbarui); 403; 422 |
| GET | `/api/admin/products` | admin | – | 200 semua produk (termasuk nonaktif) |
| POST | `/api/admin/products` | admin | data produk | 201 `{product}`; 422 |
| PATCH | `/api/admin/products/[id]` | admin | sebagian data produk | 200 `{product}`; 404; 422 |
| DELETE | `/api/admin/products/[id]` | admin | `?hard=true` opsional | 200 `{ok:true, mode:'deactivated'|'deleted'}`; 409 jika masih direferensikan |
| GET | `/api/admin/dashboard` | admin | – | 200 `{totalUsers, totalAssessments, totalFeedback, topProducts[], avgRatingByProduct[], skinTypeDistribution[]}` |
| GET | `/api/quiz-questions` | publik | – | 200 `{questions}` teks kuesioner (fallback ke teks bawaan) |
| GET | `/api/admin/quiz-questions` | admin | – | 200 `{questions}` untuk editor |
| PUT | `/api/admin/quiz-questions` | admin | `{questions:[{key,title,help,options[]}]}` | 200 `{questions}`; 422 bila nilai pilihan diubah |

Semua handler admin memanggil `requireAdmin()` → 401 jika belum login, **403** jika role bukan admin.

---

## 6. Wireframe Halaman Utama

```text
1) LANDING  /                                  [Tamu, Pengguna, Admin]
+--------------------------------------------------------------------+
| SkinMatch L'Oréal        Produk   Masuk   Daftar                   |
|                                                                    |
|   Bingung pilih skincare?            [ Ilustrasi kartu produk ]    |
|   Jawab 7 pertanyaan, dapatkan                                     |
|   3 rekomendasi yang cocok.                                        |
|   [ Mulai Kuesioner ]  [ Lihat Katalog ]                           |
|                                                                    |
|   1 Isi kuesioner  ->  2 AI mencocokkan  ->  3 Lihat alasan        |
+--------------------------------------------------------------------+
| Footer: "Prototipe akademik, data dummy, bukan diagnosis medis."   |
+--------------------------------------------------------------------+

2) LOGIN / REGISTER  /login , /register        [Tamu]
+---------------------------+   +------------------------------------+
| Masuk                     |   | Daftar                             |
| Email [___________]       |   | Nama [_______] Email [_______]     |
| Password [________]       |   | Password [_______] (min. 8)        |
| [ Masuk ]                 |   | [ Daftar ]                         |
| Belum punya akun? Daftar  |   | Sudah punya akun? Masuk            |
| (pesan error di atas)     |   | Akun demo ditampilkan di README    |
+---------------------------+   +------------------------------------+

3) KUESIONER  /quiz                            [Pengguna]
+--------------------------------------------------------------------+
| Langkah 1 dari 1  — Jawab sesuai kulitmu (7 pertanyaan, ~1 menit)   |
|                                                                    |
| 1. Jenis kulit*        ( ) Normal ( ) Kering ( ) Berminyak ...      |
| 2. Keluhan (maks 3)*   [x] Jerawat [ ] Kusam [x] Kemerahan ...      |
| 3. Sensitivitas*       ( ) Rendah ( ) Sedang ( ) Tinggi             |
| 4. Budget maksimal*    ( ) <=150rb ( ) <=300rb ( ) <=500rb ( ) Bebas|
| 5. Tekstur disukai*    ( ) Ringan ( ) Kaya ( ) Apa saja             |
| 6. Wajib bebas parfum? ( ) Ya ( ) Tidak wajib                       |
| 7. Pernah iritasi?     ( ) Ya ( ) Tidak                             |
|                                                                    |
| [ Lihat rekomendasi ]        (error validasi muncul di bawah field) |
+--------------------------------------------------------------------+

4) HASIL  /hasil/[id]                          [Pemilik / Admin]
+--------------------------------------------------------------------+
| Hasil untuk kulit Berminyak - Jerawat, Pori-pori besar              |
| Mode: cosine similarity   |   [ Kuesioner lagi ]  [ Riwayat ]      |
|                                                                    |
| +----------------------+ +----------------------+ +----------------------+
| | Garnier A (Serum)    | | Vichy B (Treatment)  | | CeraVe C (Cleanser)  |
| | Rp129.000 - Serum    | | Rp285.000 - Treatment| | Rp145.000 - Cleanser |
| | Skor kemiripan 92%   | | 87%                  | | 81%                  |
| | - Cocok untuk kulit  | | - Cocok untuk kulit  | | - Cocok untuk kulit  |
| |   berminyak          | |   berminyak          | |   berminyak          |
| | - Membantu jerawat   | | - Membantu jerawat   | | - Membantu jerawat   |
| | Rating: * * * * *    | | Rating: ...          | | Rating: ...          |
| +----------------------+ +----------------------+ +----------------------+
| Info: skor = kemiripan profil & produk, bukan jaminan hasil medis.  |
+--------------------------------------------------------------------+
  (Jika mode no_candidate -> EmptyState + saran; jika popular_fallback -> banner alasan)

5) RIWAYAT  /riwayat                           [Pengguna]
+--------------------------------------------------------------------+
| Riwayat Kuesioner Saya                                             |
| 24 Des 2026 10:15 | Berminyak | Jerawat, Pori-pori | [Lihat hasil] |
| 23 Des 2026 21:02 | Kering    | Kusam, Kering      | [Lihat hasil] |
| (kosong -> "Belum ada riwayat. Mulai kuesioner.")                  |
+--------------------------------------------------------------------+

6) DASHBOARD ADMIN  /admin                     [Admin]
+--------------------------------------------------------------------+
| Admin - Dashboard          [Produk] [Kuesioner] [Keluar]           |
| +-----------+ +-----------+ +-----------+ +---------------------+   |
| | Pengguna  | | Kuesioner | | Feedback  | | Rata-rata rating    |   |
| |   128     | |   341     | |   220     | |   4.2 / 5           |   |
| +-----------+ +-----------+ +-----------+ +---------------------+   |
| Produk paling sering direkomendasikan   Sebaran jenis kulit        |
| 1. Serum A (Garnier)   57x  |||||||      Berminyak  |||||| 38%     |
| 2. Cleanser C (CeraVe) 49x  ||||||       Kering     ||||   24%     |
| ...                                      Normal     |||    18%     |
+--------------------------------------------------------------------+

7) KELOLA PRODUK  /admin/produk                [Admin]
+--------------------------------------------------------------------+
| Katalog Produk (24)                              [ + Tambah Produk ]|
| +----------------------------------------------------------------+ |
| | Nama | Merek | Kategori | Harga | Aktif | Aksi                 | |
| | Serum A | Garnier | serum | 129000 | Ya | [Ubah] [Nonaktifkan] | |
| | ...                                                            | |
| +----------------------------------------------------------------+ |
| Form tambah/ubah (modal / panel): nama, merek, kategori, harga,    |
| jenis kulit (checkbox 5), keluhan (checkbox 8), kandungan (koma),  |
| tekstur, bebas parfum, bebas alkohol, deskripsi, aktif.            |
+--------------------------------------------------------------------+
```

### 6.1 Bahasa visual (diperbarui 24 Des 2026)

Wireframe di atas menjelaskan **isi** tiap halaman, bukan ukuran atau warna persisnya. Tampilan
memakai satu sistem desain yang konsisten:

- **Palet:** krem `#fbf6f0` sebagai latar, tinta `#211c18` untuk teks utama, emas `#b8894b` untuk
  aksen utama, plus sage (hijau lembut) dan rose (merah lembut) untuk chip atribut produk.
  Gradien emas dipakai tipis-tipis pada tombol utama, garis aksen, dan bilah skor.
- **Tipografi:** Georgia (serif) untuk judul dan angka besar, sans-serif sistem untuk teks isi.
- **Komponen yang dipakai ulang** (di `src/app/globals.css`): `.card` (sudut 1,375rem + bayangan
  lembut), `.card-lift` (efek angkat saat kursor di atas kartu), `.btn` (+ varian `-primary`,
  `-gold`, `-outline`, `-ghost`, `-danger`), `.chip` (+ `-gold`, `-sage`, `-rose`), `.option-pill`
  (pilihan kuesioner dengan status `aria-pressed`), `.field-input`, `.eyebrow`, dan `.skeleton`.
- **Pola halaman:** navbar lengket (sticky) semi-transparan; hero dua kolom pada layar ≥1024 px
  dan satu kolom di bawahnya; kartu pratinjau hasil berlapis; pita statistik berisi angka nyata
  (7 pertanyaan, 24 produk dummy, 3 rekomendasi, precision@3 0,956); panel gelap untuk bagian
  "Mengapa SkinMatch".
- **Aksesibilitas:** fokus keyboard terlihat (`:focus-visible`), kontras teks dijaga, animasi
  dinonaktifkan bila pengguna memilih `prefers-reduced-motion`, dan status pilihan tidak hanya
  dibedakan oleh warna (ada tanda centang dan `aria-pressed`).

> Catatan jujur: angka yang tampil di beranda bukan karangan. 0,956 adalah precision@3 dari
> `npm run eval` pada 60 profil uji dummy, dan 24/7/3 berasal dari katalog serta kuesioner.

---

## 7. Navigasi & Pembatasan Halaman

| Halaman | Tamu | Pengguna | Admin |
|---|---|---|---|
| `/`, `/produk`, `/login`, `/register` | boleh | boleh | boleh |
| `/quiz` | redirect ke `/login` | boleh | **ditolak** (halaman penjelasan + API 403) |
| `/riwayat` | redirect ke `/login` | miliknya | tidak ditampilkan di menu; API hanya data sendiri |
| `/hasil/[id]` | redirect ke `/login` | hanya miliknya (selain itu 403/404) | boleh semua |
| `/admin`, `/admin/produk`, `/admin/kuesioner` | redirect ke `/login` | 403 / halaman "Akses ditolak" | boleh |

Pembatasan sebenarnya tetap di **API server**; pengecekan di halaman hanya untuk kenyamanan UI.

---

## 8. Desain Fitur AI (Sistem Rekomendasi)

### 8.1 Ringkasan

| Aspek | Isi |
|---|---|
| Jenis AI | **Content-based recommendation** (sistem rekomendasi berbasis konten) dengan **cosine similarity** |
| Lokasi | `src/lib/recommender.ts` — fungsi murni, tanpa API luar |
| Input | Jawaban kuesioner + daftar produk aktif dari database |
| Output | Maksimal 3 produk terurut: `rank`, `score` (0–1), `matchPercent` (0–100), `reasons[]`, `mode` |
| Kenapa bukan API LLM | Gratis, offline, deterministik, bisa diuji dengan metrik, mudah dijelaskan |
| Pembeda dari L'Oréal | L'Oréal (ModiFace) menganalisis **foto**; proyek ini memakai **kuesioner teks** dan bukan diagnosis medis |

### 8.2 Peta bahasa: nilai database ↔ label UI

| Jenis | Nilai (database/kode) | Label Indonesia |
|---|---|---|
| `skin_type` / `skin_types` | `normal, dry, oily, combination, sensitive` | Normal, Kering, Berminyak, Kombinasi, Sensitif |
| `concerns` | `acne, dullness, dryness, oiliness, aging, dark_spots, redness, pores` | Jerawat, Kusam, Kering/dehidrasi, Minyak berlebih, Garis halus/penuaan, Noda gelap, Kemerahan, Pori-pori besar |
| `sensitivity` | `low, medium, high` | Rendah, Sedang, Tinggi |
| `texture_pref` | `light, rich, any` | Ringan, Kaya, Apa saja |
| `texture` produk | `light, rich` | Ringan, Kaya |
| `category` | `cleanser, toner, serum, moisturizer, sunscreen, treatment` | Pembersih, Toner, Serum, Pelembap, Tabir surya, Perawatan |

### 8.3 Langkah algoritma

**Langkah 1 — Filter wajib (hard filter).** Produk kandidat harus memenuhi SEMUA:

1. `is_active = true`
2. `price <= budget_max` (jika `budget_max` tidak null)
3. `skin_types` produk memuat `skin_type` pengguna
4. Jika `needsFragranceFree = prefer_fragrance_free || sensitivity ∈ {medium, high} || had_irritation`
   bernilai true → `fragrance_free = true`

**Langkah 2 — Vektor 10 dimensi.**

| Dimensi | Bobot `w` | Nilai pengguna `U` | Nilai produk `P` |
|---|---|---|---|
| `acne, dullness, dryness, oiliness, aging, dark_spots, redness, pores` (8 dim) | 3 | 1 jika keluhan dipilih | 1 jika produk menargetkan keluhan itu |
| `alcohol_free` | 1,5 | 1 jika `sensitivity = high` atau `had_irritation` | 1 jika produk `alcohol_free` |
| `light_texture` | 1 | 1 jika `texture_pref = light` | 1 jika `texture = light` |

> Jenis kulit dan bebas parfum **tidak** masuk vektor karena sudah menjadi filter wajib
> (semua kandidat pasti cocok). Tidak ada input kuesioner yang sia-sia:
> Q1 → filter, Q2 → 8 dim keluhan, Q3/Q7 → filter parfum + dim alkohol, Q4 → filter harga,
> Q5 → dim tekstur, Q6 → filter parfum.

**Langkah 3 — Cosine similarity berbobot.**

```text
              Σ ( w_i × U_i × P_i )
cos(U, P) = ─────────────────────────────────────
            √( Σ w_i × U_i² ) × √( Σ w_i × P_i² )
```

- `score` = cos ∈ [0, 1] (semua nilai 0/1 sehingga tidak negatif).
- `matchPercent` = `Math.round(score × 100)`.
- Urutkan `score` menurun; seri → `popularity` menurun → `id` menaik; ambil 3 teratas.

**Langkah 4 — Alasan (`reasons`, maksimal 4, disusun dari atribut nyata produk):**

1. `"Cocok untuk kulit {label skin_type}"`
2. Untuk tiap keluhan pilihan yang cocok (maks 2): `"Membantu mengatasi {label keluhan}"`
3. `"Bebas parfum"` jika `fragrance_free` dan pengguna membutuhkannya
4. `"Bebas alkohol"` jika `alcohol_free` dan pengguna butuh bebas alkohol
5. `"Tekstur ringan"` jika `texture = light` dan pengguna memilih tekstur ringan

**Langkah 5 — Mode hasil & fallback (jujur, tanpa memalsukan skor):**

| Kondisi | `mode` | Perilaku |
|---|---|---|
| Ada ≥ 1 kandidat dan maksimal `score > 0` | `cosine` | Tampilkan 3 teratas dengan skor & alasan |
| Ada kandidat tetapi semua `score = 0` (tidak ada keluhan/preferensi yang cocok) | `popular_fallback` | Urutkan kandidat filtered berdasarkan `popularity`; `score = null`; UI menampilkan banner: "Tidak ditemukan produk yang spesifik untuk keluhan pilihan Anda. Berikut produk yang cocok untuk jenis kulit dan budget Anda." |
| Tidak ada kandidat setelah filter wajib | `no_candidate` | `items = []`; assessment tetap tersimpan; UI menampilkan empty state + saran (naikkan budget / ubah jenis kulit) |
| Error tak terduga (DB/modsul) | – | API 500 `{error: "Terjadi kesalahan saat menghitung rekomendasi..."}`; tidak menampilkan hasil palsu |

### 8.4 Kenapa AI memang dibutuhkan

- **Baseline non-AI** (filter lalu urutkan popularitas / urutan katalog) memberi produk yang **sama**
  untuk semua orang dengan jenis kulit & budget sama — tidak peduli keluhan dan preferensi.
- Aturan `if-else` bisa menyaring, tetapi **tidak bisa memberi peringkat lunak** ketika ada
  beberapa keluhan sekaligus, preferensi tekstur, dan kebutuhan bebas alkohol yang saling bersaing.
- Cosine similarity memberi **skor kemiripan yang bisa diurutkan**, transparan (bisa dihitung
  manual), dan otomatis berlaku untuk produk baru yang ditambahkan admin (cukup isi atributnya).
- Ini AI sederhana (bukan deep learning) — dipilih jujur sesuai waktu & kemampuan penjelasan.

### 8.5 Evaluasi AI

| Aspek | Rencana |
|---|---|
| Data uji | `data/eval_profiles.json` — **60 profil dummy** + `relevant_product_ids`; terpisah dari akun/seed demo; tidak dipakai untuk melatih apa pun |
| Aturan pelabelan ground truth (dummy) | Produk dianggap **relevan** untuk profil jika lolos filter wajib **dan** menargetkan ≥ 1 keluhan yang dipilih. Label dihitung dengan aturan deterministik ini dari atribut produk dummy; setiap profil dijamin punya ≥ 2 produk relevan |
| Metrik utama | **precision@3** = rata-rata `|top3 ∩ relevan| / 3` |
| Metrik pendamping | **recall@3** = rata-rata `|top3 ∩ relevan| / |relevan|`; **hard-filter pass rate** (harus 100%); jumlah fallback |
| Baseline pembanding | Filter wajib yang sama, lalu urutkan berdasarkan `popularity` menurun (bukan AI) |
| Target | precision@3 model ≥ 0,80 **dan** > baseline. Jika tidak tercapai, dianalisis dan dilaporkan apa adanya |
| Bobot | Ditetapkan berdasarkan penalaran domain sebelum evaluasi; data uji **tidak** dipakai untuk menyetel bobot. Jika diubah setelah melihat hasil, dicatat jujur sebagai keterbatasan (menjadi data validasi) |
| Cara menjalankan | `npm run eval` → mencetak tabel perbandingan model vs baseline; output ditempel ke `docs/PENGUJIAN.md` |
| Keterbatasan (wajib ditulis) | Label dibuat sendiri dan berasal dari atribut yang sama → mengukur konsistensi internal, **bukan** kepuasan pelanggan nyata; produk & pengguna dummy; belum ada validasi dermatolog; jika ada uji pengguna nyata (3–5 orang) hanya sebagai tambahan |
| Validasi tambahan (opsional, nilai tambah) | Minta 3–5 teman mencoba aplikasi, isi rating; laporkan rata-rata rating dan komentar secara jujur |

### 8.6 Contoh perhitungan manual (ilustrasi, angka dummy)

Profil: kulit berminyak, keluhan `acne` + `pores`, sensitivitas sedang, tekstur `light`.
Filter: aktif, harga ≤ budget, `oily` ada di `skin_types`, `fragrance_free = true`.
Produk X (lolos filter; `concerns = [acne, pores]`, `alcohol_free = true`, `texture = light`):

```text
U = acne 1, pores 1, alcohol_free 1 (sensitivitas sedang? -> tidak, 0), light 1
  -> asumsi sensitivitas sedang: U = [acne 1, pores 1, alkohol 0, light 1]
P = [acne 1, pores 1, alkohol 1, light 1]
Σ w·U·P = 3·1·1 + 3·1·1 + 1,5·0·1 + 1·1·1 = 7
Σ w·U²  = 3 + 3 + 0 + 1 = 7          -> akar = 2,6458
Σ w·P²  = 3 + 3 + 1,5 + 1 = 8,5      -> akar = 2,9155
cos = 7 / (2,6458 × 2,9155) = 7 / 7,714 = 0,9075 -> matchPercent = 91%
```

(Contoh ini untuk memastikan rumus bisa dijelaskan; angka sebenarnya dihitung kode.)

---

## 9. Keamanan dan Privasi

| Ancaman | Mitigasi |
|---|---|
| Password bocor | Hash `bcryptjs` (10 salt rounds); tidak pernah dikirim balik API; tidak di-log |
| SQL injection | Semua query memakai tagged template `sql\`...\`` dari postgres.js (parameterized); tidak ada string SQL yang disambung dengan input pengguna. Pengecualian: `scripts/init-db.mjs` menjalankan isi file `db/schema.sql` (file lokal tetap, bukan input pengguna) |
| Akses tanpa hak | `requireUser()` / `requireAdmin()` di setiap route; cek kepemilikan `user_id` untuk riwayat, hasil, feedback |
| XSS | React meng-escape teks; tidak memakai `dangerouslySetInnerHTML`; deskripsi admin ditampilkan sebagai teks |
| CSRF | Cookie `SameSite=Lax`; mutasi memakai `fetch` JSON (tanpa form lintas situs) |
| Sesi dicuri | Cookie `HttpOnly`, `Secure` di produksi, masa berlaku 7 hari; `SESSION_SECRET` panjang acak di env |
| Rahasia di repo | `.gitignore` memuat `.env*` kecuali `.env.example`; `.env.example` hanya berisi nama variabel |
| Data pribadi | Hanya nama & email dummy untuk demo; tidak minta data sensitif; label "data dummy" di UI |
| Input aneh | Validasi tipe, panjang, enum, angka di server → 422 dengan pesan yang jelas |

---

## 10. Penanganan Error, Loading, dan Empty State

| Keadaan | Tampilan |
|---|---|
| Loading | Tombol nonaktif + teks "Memproses...", skeleton/spinner sederhana |
| Input salah (422) | Pesan per field atau banner merah berisi alasan; nilai form tidak hilang |
| Belum login akses halaman terlindungi | Redirect ke `/login?next=...` |
| Role salah (403) | Halaman "Akses ditolak — halaman ini hanya untuk admin" |
| Riwayat kosong | "Belum ada riwayat. Mulai kuesioner." + tombol ke `/quiz` |
| Produk admin kosong | Empty state + tombol "Tambah produk" |
| `no_candidate` | Kartu info + saran ubah budget, tombol "Ulangi kuesioner" |
| `popular_fallback` | Banner informasi alasan (bukan error) + 3 kartu tanpa persentase skor |
| Gangguan jaringan/DB | Banner "Gagal memuat data. Coba lagi." + tombol "Coba lagi" |

---

## 11. Keputusan Desain dan Trade-off

| Keputusan | Alternatif yang ditolak | Alasan |
|---|---|---|
| Content-based cosine di TypeScript | API LLM / computer vision | Gratis, offline, deterministik, bisa diukur; sesuai 1 hari & kemampuan penjelasan |
| Filter wajib dulu, baru ranking | Ranking murni tanpa filter | Menjamin rekomendasi tidak melanggar budget / jenis kulit / bebas parfum |
| Postgres cloud (Neon) | SQLite lokal | Sama untuk lokal & Vercel; data tidak hilang saat deploy serverless; driver `postgres` tetap bisa dipakai untuk Postgres lokal saat dev |
| Raw SQL via driver | Prisma/ORM | Lebih sedikit "keajaiban"; SQL terlihat jelas untuk dijelaskan |
| Halaman client + API JSON | Server Components + Server Actions | Satu pola alur (browser → API → DB) yang seragam dan mudah dijelaskan |
| bcryptjs + JWT cookie | NextAuth | Sedikit dependency, alur login terlihat seluruhnya di kode kita |
| Tidak ada keranjang/checkout | E-commerce lengkap | Batas waktu 1 hari; fokus pada alur masalah utama |

---

## 12. Rencana Pengujian (ringkas — detail di Tahap 4)

1. **Uji fungsional black-box** tiap fitur utama, termasuk input salah dan akses role tidak berhak.
2. **Uji perhitungan cosine** dengan 1–2 contoh manual untuk memastikan kode = rumus.
3. **`npm run eval`** untuk precision@3, recall@3, hard-filter pass rate, vs baseline.
4. **Uji build produksi** `npm run build` dan smoke test di URL deploy.
