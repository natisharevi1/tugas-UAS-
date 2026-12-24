-- Skema database SkinMatch L'Oréal (PostgreSQL)
-- Dijalankan oleh scripts/init-db.mjs. Skrip ini MENGHAPUS lalu membuat ulang tabel.

DROP TABLE IF EXISTS feedback CASCADE;
DROP TABLE IF EXISTS recommendations CASCADE;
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
  brand          TEXT NOT NULL,
  category       TEXT NOT NULL CHECK (category IN ('cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen', 'treatment')),
  price          INTEGER NOT NULL CHECK (price > 0),
  description    TEXT NOT NULL,
  skin_types     TEXT[] NOT NULL,
  concerns       TEXT[] NOT NULL DEFAULT '{}',
  ingredients    TEXT[] NOT NULL DEFAULT '{}',
  texture        TEXT NOT NULL CHECK (texture IN ('light', 'rich')),
  fragrance_free BOOLEAN NOT NULL DEFAULT false,
  alcohol_free   BOOLEAN NOT NULL DEFAULT false,
  popularity     INTEGER NOT NULL DEFAULT 0 CHECK (popularity >= 0),
  is_active      BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_active ON products (is_active);

-- ------------------------------------------------------------------ teks kuesioner
-- Hanya teks/pertanyaan/pilihan yang bisa diubah admin. Kolom key dan value pilihan
-- TIDAK boleh berubah karena dipakai oleh validasi server dan perhitungan AI.
CREATE TABLE quiz_questions (
  key         TEXT PRIMARY KEY,
  step        INTEGER NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  help        TEXT NOT NULL DEFAULT '',
  options     JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------ kuesioner
CREATE TABLE assessments (
  id                     SERIAL PRIMARY KEY,
  user_id                INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  skin_type              TEXT NOT NULL CHECK (skin_type IN ('normal', 'dry', 'oily', 'combination', 'sensitive')),
  concerns               TEXT[] NOT NULL,
  sensitivity            TEXT NOT NULL CHECK (sensitivity IN ('low', 'medium', 'high')),
  budget_max             INTEGER NULL,
  texture_pref           TEXT NOT NULL CHECK (texture_pref IN ('light', 'rich', 'any')),
  prefer_fragrance_free  BOOLEAN NOT NULL,
  had_irritation         BOOLEAN NOT NULL,
  result_mode            TEXT NOT NULL CHECK (result_mode IN ('cosine', 'popular_fallback', 'no_candidate')),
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

-- ------------------------------------------------------------------ rating pengguna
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
