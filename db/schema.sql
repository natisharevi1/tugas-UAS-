-- Skema database SkinMatch × Emina (PostgreSQL)
-- Dijalankan oleh scripts/init-db.mjs. Skrip ini MENGHAPUS lalu membuat ulang tabel.

DROP TABLE IF EXISTS feedback CASCADE;
DROP TABLE IF EXISTS recommendations CASCADE;
DROP TABLE IF EXISTS recommendation_rule_products CASCADE;
DROP TABLE IF EXISTS recommendation_rules CASCADE;
DROP TABLE IF EXISTS assessments CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS quiz_questions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ------------------------------------------------------------------ pengguna
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------ produk
CREATE TABLE products (
  id             SERIAL PRIMARY KEY,
  name           TEXT NOT NULL,
  brand          TEXT NOT NULL DEFAULT 'Emina',
  category       TEXT NOT NULL CHECK (category IN ('cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen', 'treatment')),
  price          INTEGER NOT NULL CHECK (price >= 0),
  description    TEXT NOT NULL,
  benefits       TEXT[] NOT NULL DEFAULT '{}',
  skin_types     TEXT[] NOT NULL,
  concerns       TEXT[] NOT NULL DEFAULT '{}',
  needs          TEXT[] NOT NULL DEFAULT '{}',
  ingredients    TEXT[] NOT NULL DEFAULT '{}',
  texture        TEXT NOT NULL CHECK (texture IN ('light', 'gel', 'cream', 'rich')),
  fragrance_free BOOLEAN NOT NULL DEFAULT false,
  alcohol_free   BOOLEAN NOT NULL DEFAULT false,
  popularity     INTEGER NOT NULL DEFAULT 0 CHECK (popularity >= 0),
  image_url      TEXT NOT NULL DEFAULT '',
  is_active      BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_active ON products (is_active);

-- ------------------------------------------------------------------ aturan rekomendasi (admin)
-- Aturan menambah bonus skor untuk produk tertentu bila jawaban pengguna cocok.
-- Aturan TIDAK mengalahkan filter wajib jenis kulit; hanya memprioritaskan produk
-- yang sudah lolos filter. Satu aturan dapat dihubungkan ke banyak produk.
CREATE TABLE recommendation_rules (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  dimension   TEXT NOT NULL CHECK (dimension IN ('skin_type', 'concern', 'need', 'texture', 'sensitivity')),
  value       TEXT NOT NULL,
  bonus       NUMERIC(4,2) NOT NULL DEFAULT 1 CHECK (bonus >= 0 AND bonus <= 5),
  reason      TEXT NOT NULL DEFAULT '',
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE recommendation_rule_products (
  rule_id    INTEGER NOT NULL REFERENCES recommendation_rules (id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  PRIMARY KEY (rule_id, product_id)
);

CREATE INDEX idx_rule_products_product ON recommendation_rule_products (product_id);

-- ------------------------------------------------------------------ pertanyaan kuesioner
-- Pertanyaan dan pilihan dikelola admin. `dimension` menentukan cara jawaban
-- dipakai oleh mesin rekomendasi. `options` berisi array {value,label,hint}.
CREATE TABLE quiz_questions (
  key         TEXT PRIMARY KEY,
  step        INTEGER NOT NULL,
  title       TEXT NOT NULL,
  help        TEXT NOT NULL DEFAULT '',
  type        TEXT NOT NULL DEFAULT 'single' CHECK (type IN ('single', 'multi')),
  dimension   TEXT NOT NULL DEFAULT 'info' CHECK (dimension IN ('skin_type', 'concern', 'need', 'sensitivity', 'texture', 'info')),
  weight      INTEGER NOT NULL DEFAULT 1 CHECK (weight >= 0),
  max_select  INTEGER NOT NULL DEFAULT 1 CHECK (max_select >= 1),
  options     JSONB NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------ kuesioner
CREATE TABLE assessments (
  id                     SERIAL PRIMARY KEY,
  user_id                INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  answers                JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Kolom lama dipertahankan agar data/riwayat lama tetap bisa ditampilkan.
  skin_type              TEXT NULL,
  concerns               TEXT[] NOT NULL DEFAULT '{}',
  sensitivity            TEXT NULL,
  budget_max             INTEGER NULL,
  texture_pref           TEXT NULL,
  prefer_fragrance_free  BOOLEAN NOT NULL DEFAULT false,
  had_irritation         BOOLEAN NOT NULL DEFAULT false,
  result_mode            TEXT NOT NULL CHECK (result_mode IN ('rule_match', 'cosine', 'popular_fallback', 'no_candidate')),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_assessments_user ON assessments (user_id, created_at DESC);

-- ------------------------------------------------------------------ hasil rekomendasi
CREATE TABLE recommendations (
  id            SERIAL PRIMARY KEY,
  assessment_id INTEGER NOT NULL REFERENCES assessments (id) ON DELETE CASCADE,
  product_id    INTEGER NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  score         DOUBLE PRECISION NULL,
  rank          INTEGER NOT NULL CHECK (rank >= 1),
  reasons       TEXT[] NOT NULL DEFAULT '{}',
  UNIQUE (assessment_id, product_id),
  UNIQUE (assessment_id, rank)
);

CREATE INDEX idx_recommendations_product ON recommendations (product_id);

-- ------------------------------------------------------------------ rating pengguna (opsional)
CREATE TABLE feedback (
  id            SERIAL PRIMARY KEY,
  assessment_id INTEGER NOT NULL REFERENCES assessments (id) ON DELETE CASCADE,
  user_id       INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id    INTEGER NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (assessment_id, product_id)
);

CREATE INDEX idx_feedback_product ON feedback (product_id);
