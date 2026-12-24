// Validasi input di SERVER. Semua fungsi melempar ApiError(422) dengan pesan jelas.

import { ApiError } from "./api";
import {
  CATEGORIES,
  CONCERNS,
  MAX_CONCERNS,
  SENSITIVITIES,
  SKIN_TYPES,
  TEXTURE_PREFS,
  TEXTURES,
  type Category,
  type Concern,
  type Sensitivity,
  type SkinType,
  type Texture,
  type TexturePref,
} from "./labels";
import type { QuizAnswers } from "./types";
import {
  DEFAULT_QUIZ_QUESTIONS,
  QUIZ_KEYS,
  withDefaults,
  type QuizKey,
  type QuizOption,
  type QuizQuestion,
} from "./quiz-config";

const BUDGET_VALUES = [150000, 300000, 500000];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asObject(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(422, "Format data tidak valid.");
  }
  return body as Record<string, unknown>;
}

function text(value: unknown, label: string, min: number, max: number): string {
  if (typeof value !== "string") throw new ApiError(422, `${label} wajib diisi.`);
  const trimmed = value.trim();
  if (trimmed.length < min) {
    throw new ApiError(422, min <= 1 ? `${label} wajib diisi.` : `${label} minimal ${min} karakter.`);
  }
  if (trimmed.length > max) throw new ApiError(422, `${label} maksimal ${max} karakter.`);
  return trimmed;
}

function boolean(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") throw new ApiError(422, `${label} harus bernilai ya atau tidak.`);
  return value;
}

function integer(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new ApiError(422, `${label} harus berupa bilangan bulat.`);
  }
  if (value < min || value > max) {
    throw new ApiError(422, `${label} harus di antara ${min} dan ${max}.`);
  }
  return value;
}

function oneOf<T extends string>(value: unknown, label: string, allowed: readonly T[]): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new ApiError(422, `${label} tidak valid.`);
  }
  return value as T;
}

function listOf<T extends string>(
  value: unknown,
  label: string,
  allowed: readonly T[],
  min: number,
  max: number,
): T[] {
  if (!Array.isArray(value)) throw new ApiError(422, `${label} harus berupa daftar.`);
  const result: T[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowed.includes(item as T)) {
      throw new ApiError(422, `${label} berisi nilai yang tidak valid.`);
    }
    if (!result.includes(item as T)) result.push(item as T);
  }
  if (result.length < min) throw new ApiError(422, `${label} minimal ${min} pilihan.`);
  if (result.length > max) throw new ApiError(422, `${label} maksimal ${max} pilihan.`);
  return result;
}

// ---------------------------------------------------------------- auth

export type RegisterInput = { name: string; email: string; password: string };

export function validateRegister(body: unknown): RegisterInput {
  const data = asObject(body);
  const name = text(data.name, "Nama", 2, 80);
  const email = text(data.email, "Email", 3, 120).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) throw new ApiError(422, "Format email tidak valid.");
  if (typeof data.password !== "string" || data.password.length < 8) {
    throw new ApiError(422, "Password minimal 8 karakter.");
  }
  if (data.password.length > 72) throw new ApiError(422, "Password maksimal 72 karakter.");
  return { name, email, password: data.password };
}

export type LoginInput = { email: string; password: string };

export function validateLogin(body: unknown): LoginInput {
  const data = asObject(body);
  const email = text(data.email, "Email", 1, 120).toLowerCase();
  if (typeof data.password !== "string" || data.password.length === 0) {
    throw new ApiError(422, "Password wajib diisi.");
  }
  return { email, password: data.password };
}

// ---------------------------------------------------------------- kuesioner

export function validateQuiz(body: unknown): QuizAnswers {
  const data = asObject(body);

  const skin_type = oneOf<SkinType>(data.skin_type, "Jenis kulit", SKIN_TYPES);
  const concerns = listOf<Concern>(data.concerns, "Keluhan", CONCERNS, 1, MAX_CONCERNS);
  const sensitivity = oneOf<Sensitivity>(data.sensitivity, "Tingkat sensitivitas", SENSITIVITIES);

  let budget_max: number | null;
  if (data.budget_max === null) {
    budget_max = null;
  } else if (typeof data.budget_max === "number" && BUDGET_VALUES.includes(data.budget_max)) {
    budget_max = data.budget_max;
  } else {
    throw new ApiError(422, "Pilihan budget tidak valid.");
  }

  const texture_pref = oneOf<TexturePref>(data.texture_pref, "Preferensi tekstur", TEXTURE_PREFS);
  const prefer_fragrance_free = boolean(data.prefer_fragrance_free, "Wajib bebas parfum");
  const had_irritation = boolean(data.had_irritation, "Riwayat iritasi");

  return {
    skin_type,
    concerns,
    sensitivity,
    budget_max,
    texture_pref,
    prefer_fragrance_free,
    had_irritation,
  };
}

// ---------------------------------------------------------------- produk

export type ProductCreateInput = {
  name: string;
  brand: string;
  category: Category;
  price: number;
  description: string;
  skin_types: SkinType[];
  concerns: Concern[];
  ingredients: string[];
  texture: Texture;
  fragrance_free: boolean;
  alcohol_free: boolean;
  popularity: number;
  is_active: boolean;
};

export type ProductUpdateInput = Partial<ProductCreateInput>;

function parseIngredients(value: unknown): string[] {
  if (!Array.isArray(value)) throw new ApiError(422, "Kandungan harus berupa daftar.");
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.trim().length === 0 || item.trim().length > 60) {
      throw new ApiError(422, "Setiap kandungan harus berupa teks 1–60 karakter.");
    }
    if (!result.includes(item.trim())) result.push(item.trim());
  }
  if (result.length > 20) throw new ApiError(422, "Kandungan maksimal 20 item.");
  return result;
}

export function validateProductCreate(body: unknown): ProductCreateInput {
  const data = asObject(body);
  const name = text(data.name, "Nama produk", 2, 120);
  const brand = text(data.brand, "Merek", 1, 60);
  const category = oneOf<Category>(data.category, "Kategori", CATEGORIES);
  const price = integer(data.price, "Harga", 1000, 10_000_000);
  const description = text(data.description, "Deskripsi", 5, 1000);
  const skin_types = listOf<SkinType>(data.skin_types, "Jenis kulit yang cocok", SKIN_TYPES, 1, 5);
  const concerns = listOf<Concern>(data.concerns ?? [], "Keluhan yang ditangani", CONCERNS, 0, 8);
  const ingredients = parseIngredients(data.ingredients ?? []);
  const texture = oneOf<Texture>(data.texture, "Tekstur", TEXTURES);
  const fragrance_free = boolean(data.fragrance_free, "Bebas parfum");
  const alcohol_free = boolean(data.alcohol_free, "Bebas alkohol");
  const popularity =
    data.popularity === undefined ? 0 : integer(data.popularity, "Skor popularitas", 0, 100000);
  const is_active = data.is_active === undefined ? true : boolean(data.is_active, "Status aktif");

  return {
    name,
    brand,
    category,
    price,
    description,
    skin_types,
    concerns,
    ingredients,
    texture,
    fragrance_free,
    alcohol_free,
    popularity,
    is_active,
  };
}

export function validateProductUpdate(body: unknown): ProductUpdateInput {
  const data = asObject(body);
  const update: ProductUpdateInput = {};

  if ("name" in data) update.name = text(data.name, "Nama produk", 2, 120);
  if ("brand" in data) update.brand = text(data.brand, "Merek", 1, 60);
  if ("category" in data) update.category = oneOf<Category>(data.category, "Kategori", CATEGORIES);
  if ("price" in data) update.price = integer(data.price, "Harga", 1000, 10_000_000);
  if ("description" in data) update.description = text(data.description, "Deskripsi", 5, 1000);
  if ("skin_types" in data) {
    update.skin_types = listOf<SkinType>(data.skin_types, "Jenis kulit yang cocok", SKIN_TYPES, 1, 5);
  }
  if ("concerns" in data) {
    update.concerns = listOf<Concern>(data.concerns, "Keluhan yang ditangani", CONCERNS, 0, 8);
  }
  if ("ingredients" in data) update.ingredients = parseIngredients(data.ingredients);
  if ("texture" in data) update.texture = oneOf<Texture>(data.texture, "Tekstur", TEXTURES);
  if ("fragrance_free" in data) update.fragrance_free = boolean(data.fragrance_free, "Bebas parfum");
  if ("alcohol_free" in data) update.alcohol_free = boolean(data.alcohol_free, "Bebas alkohol");
  if ("popularity" in data) {
    update.popularity = integer(data.popularity, "Skor popularitas", 0, 100000);
  }
  if ("is_active" in data) update.is_active = boolean(data.is_active, "Status aktif");

  if (Object.keys(update).length === 0) {
    throw new ApiError(422, "Tidak ada data produk yang dikirim untuk diubah.");
  }
  return update;
}

// ---------------------------------------------------------------- feedback

export type FeedbackInput = { assessment_id: number; product_id: number; rating: number };

export function validateFeedback(body: unknown): FeedbackInput {
  const data = asObject(body);
  const assessment_id = integer(data.assessment_id, "ID kuesioner", 1, Number.MAX_SAFE_INTEGER);
  const product_id = integer(data.product_id, "ID produk", 1, Number.MAX_SAFE_INTEGER);
  const rating = integer(data.rating, "Rating", 1, 5);
  return { assessment_id, product_id, rating };
}

// ---------------------------------------------------------------- teks kuesioner

/**
 * Admin hanya boleh mengubah teks. Nilai (value) tiap pilihan dan jumlahnya harus
 * tetap sama seperti bawaan, karena nilai itu yang disimpan di database dan dipakai AI.
 */
export function validateQuizQuestionsUpdate(body: unknown): QuizQuestion[] {
  const data = asObject(body);
  if (!Array.isArray(data.questions)) {
    throw new ApiError(422, "Daftar pertanyaan wajib dikirim.");
  }
  if (data.questions.length !== QUIZ_KEYS.length) {
    throw new ApiError(422, `Kuesioner harus berisi ${QUIZ_KEYS.length} pertanyaan.`);
  }

  const result: QuizQuestion[] = [];
  for (const [index, raw] of data.questions.entries()) {
    const item = asObject(raw);
    const key = oneOf<QuizKey>(item.key, `Pertanyaan ke-${index + 1}`, QUIZ_KEYS);
    if (result.some((question) => question.key === key)) {
      throw new ApiError(422, "Setiap pertanyaan hanya boleh muncul satu kali.");
    }

    const expected = DEFAULT_QUIZ_QUESTIONS.find((question) => question.key === key);
    if (!expected) throw new ApiError(422, "Pertanyaan tidak dikenali.");

    const title = text(item.title, `Judul pertanyaan ${index + 1}`, 5, 160);
    const help = text(item.help ?? "", `Penjelasan pertanyaan ${index + 1}`, 0, 300);

    if (!Array.isArray(item.options)) {
      throw new ApiError(422, `Pilihan pertanyaan ${index + 1} harus berupa daftar.`);
    }
    if (item.options.length !== expected.options.length) {
      throw new ApiError(
        422,
        `Jumlah pilihan pertanyaan ${index + 1} tidak boleh diubah (harus ${expected.options.length}).`,
      );
    }

    const options: QuizOption[] = [];
    for (const rawOption of item.options) {
      const option = asObject(rawOption);
      const canonical = expected.options.find((row) => row.value === option.value);
      if (!canonical) {
        throw new ApiError(
          422,
          "Nilai pilihan tidak boleh diubah karena dipakai untuk menghitung rekomendasi.",
        );
      }
      if (options.some((row) => row.value === canonical.value)) {
        throw new ApiError(422, "Pilihan tidak boleh duplikat.");
      }
      const label = text(option.label, "Label pilihan", 1, 80);
      const hint =
        option.hint === undefined || option.hint === ""
          ? undefined
          : text(option.hint, "Petunjuk pilihan", 1, 120);
      options.push(hint ? { value: canonical.value, label, hint } : { value: canonical.value, label });
    }
    result.push({ key, step: index + 1, title, help, options });
  }

  return withDefaults(result);
}

// ---------------------------------------------------------------- util

export function parseId(value: string): number {
  if (!/^\d+$/.test(value)) throw new ApiError(400, "ID tidak valid.");
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new ApiError(400, "ID tidak valid.");
  return id;
}
