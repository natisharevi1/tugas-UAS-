// Validasi input di SERVER. Semua fungsi melempar ApiError(422) dengan pesan jelas.

import { ApiError } from "./api";
import {
  CATEGORIES,
  CONCERNS,
  NEEDS,
  SKIN_TYPES,
  TEXTURES,
  type Category,
  type Concern,
  type Need,
  type SkinType,
  type Texture,
} from "./labels";
import {
  QUIZ_DIMENSIONS,
  allowedValues,
  answerValues,
  normalizeQuestions,
  type QuizDimension,
  type QuizOption,
  type QuizQuestion,
} from "./quiz-config";
import type { AnswerMap } from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KEY_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;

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

function optionalText(value: unknown, label: string, max: number): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new ApiError(422, `${label} tidak valid.`);
  if (value.trim().length > max) throw new ApiError(422, `${label} maksimal ${max} karakter.`);
  return value.trim();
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

function stringList(value: unknown, label: string, min: number, max: number, maxLength: number): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new ApiError(422, `${label} harus berupa daftar.`);
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") throw new ApiError(422, `${label} berisi nilai yang tidak valid.`);
    const trimmed = item.trim();
    if (trimmed.length === 0) continue;
    if (trimmed.length < min || trimmed.length > maxLength) {
      throw new ApiError(422, `Setiap ${label.toLowerCase()} harus ${min}–${maxLength} karakter.`);
    }
    if (!result.includes(trimmed)) result.push(trimmed);
  }
  if (result.length > max) throw new ApiError(422, `${label} maksimal ${max} item.`);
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

// ---------------------------------------------------------------- jawaban kuesioner

/** Validasi jawaban terhadap pertanyaan aktif yang tersimpan di database. */
export function validateQuizAnswers(body: unknown, questions: QuizQuestion[]): AnswerMap {
  const data = asObject(body);
  const rawAnswers = data.answers;
  if (typeof rawAnswers !== "object" || rawAnswers === null || Array.isArray(rawAnswers)) {
    throw new ApiError(422, "Jawaban kuesioner wajib dikirim.");
  }
  const answers = rawAnswers as Record<string, unknown>;
  const active = normalizeQuestions(questions.filter((question) => question.is_active));
  if (active.length === 0) {
    throw new ApiError(422, "Kuesioner belum memiliki pertanyaan aktif.");
  }

  const result: AnswerMap = {};
  for (const question of active) {
    const values = answerValues(answers[question.key]);
    if (values.length === 0) {
      throw new ApiError(422, `Pertanyaan "${question.title}" belum dijawab.`);
    }

    const validValues = question.options.map((option) => option.value);
    for (const value of values) {
      if (!validValues.includes(value)) {
        throw new ApiError(422, `Jawaban untuk "${question.title}" tidak valid.`);
      }
    }

    if (question.type === "single") {
      if (values.length !== 1) {
        throw new ApiError(422, `Pertanyaan "${question.title}" hanya boleh satu jawaban.`);
      }
      result[question.key] = values[0];
    } else {
      const unique = [...new Set(values)];
      if (unique.length > Math.max(1, question.max_select)) {
        throw new ApiError(
          422,
          `Pertanyaan "${question.title}" maksimal ${question.max_select} pilihan.`,
        );
      }
      result[question.key] = unique;
    }
  }

  return result;
}

// ---------------------------------------------------------------- produk

export type ProductCreateInput = {
  name: string;
  brand: string;
  category: Category;
  price: number;
  description: string;
  benefits: string[];
  skin_types: SkinType[];
  concerns: Concern[];
  needs: Need[];
  ingredients: string[];
  texture: Texture;
  fragrance_free: boolean;
  alcohol_free: boolean;
  popularity: number;
  image_url: string;
  is_active: boolean;
};

export type ProductUpdateInput = Partial<ProductCreateInput>;

function parseImageUrl(value: unknown): string {
  const url = optionalText(value, "URL gambar", 500);
  if (url.length === 0) return "";
  if (!/^(https?:\/\/|\/)/.test(url)) {
    throw new ApiError(422, "URL gambar harus diawali http(s):// atau /.");
  }
  return url;
}

export function validateProductCreate(body: unknown): ProductCreateInput {
  const data = asObject(body);
  const name = text(data.name, "Nama produk", 2, 120);
  const brand = data.brand === undefined ? "Emina" : text(data.brand, "Merek", 1, 60);
  const category = oneOf<Category>(data.category, "Kategori", CATEGORIES);
  const price = integer(data.price, "Harga", 1000, 10_000_000);
  const description = text(data.description, "Deskripsi", 5, 1200);
  const benefits = stringList(data.benefits, "Manfaat", 3, 10, 160);
  const skin_types = listOf<SkinType>(data.skin_types, "Jenis kulit yang cocok", SKIN_TYPES, 1, 5);
  const concerns = listOf<Concern>(data.concerns, "Keluhan yang ditangani", CONCERNS, 0, 8);
  const needs = listOf<Need>(data.needs, "Kebutuhan skincare", NEEDS, 0, 6);
  const ingredients = stringList(data.ingredients, "Kandungan", 1, 20, 80);
  const texture = oneOf<Texture>(data.texture, "Tekstur", TEXTURES);
  const fragrance_free = boolean(data.fragrance_free, "Bebas parfum");
  const alcohol_free = boolean(data.alcohol_free, "Bebas alkohol");
  const popularity =
    data.popularity === undefined ? 0 : integer(data.popularity, "Skor popularitas", 0, 100000);
  const image_url = parseImageUrl(data.image_url);
  const is_active = data.is_active === undefined ? true : boolean(data.is_active, "Status aktif");

  return {
    name,
    brand,
    category,
    price,
    description,
    benefits,
    skin_types,
    concerns,
    needs,
    ingredients,
    texture,
    fragrance_free,
    alcohol_free,
    popularity,
    image_url,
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
  if ("description" in data) update.description = text(data.description, "Deskripsi", 5, 1200);
  if ("benefits" in data) update.benefits = stringList(data.benefits, "Manfaat", 3, 10, 160);
  if ("skin_types" in data) {
    update.skin_types = listOf<SkinType>(data.skin_types, "Jenis kulit yang cocok", SKIN_TYPES, 1, 5);
  }
  if ("concerns" in data) {
    update.concerns = listOf<Concern>(data.concerns, "Keluhan yang ditangani", CONCERNS, 0, 8);
  }
  if ("needs" in data) update.needs = listOf<Need>(data.needs, "Kebutuhan skincare", NEEDS, 0, 6);
  if ("ingredients" in data) update.ingredients = stringList(data.ingredients, "Kandungan", 1, 20, 80);
  if ("texture" in data) update.texture = oneOf<Texture>(data.texture, "Tekstur", TEXTURES);
  if ("fragrance_free" in data) update.fragrance_free = boolean(data.fragrance_free, "Bebas parfum");
  if ("alcohol_free" in data) update.alcohol_free = boolean(data.alcohol_free, "Bebas alkohol");
  if ("popularity" in data) {
    update.popularity = integer(data.popularity, "Skor popularitas", 0, 100000);
  }
  if ("image_url" in data) update.image_url = parseImageUrl(data.image_url);
  if ("is_active" in data) update.is_active = boolean(data.is_active, "Status aktif");

  if (Object.keys(update).length === 0) {
    throw new ApiError(422, "Tidak ada data produk yang dikirim untuk diubah.");
  }
  return update;
}

// ---------------------------------------------------------------- pertanyaan kuesioner (admin)

export type QuizQuestionInput = {
  key: string;
  step: number;
  title: string;
  help: string;
  type: "single" | "multi";
  dimension: QuizDimension;
  weight: number;
  max_select: number;
  options: QuizOption[];
  is_active: boolean;
};

function parseOptions(value: unknown, dimension: QuizDimension): QuizOption[] {
  if (!Array.isArray(value)) throw new ApiError(422, "Pilihan jawaban harus berupa daftar.");
  if (value.length < 2) throw new ApiError(422, "Setiap pertanyaan minimal punya 2 pilihan.");
  if (value.length > 12) throw new ApiError(422, "Setiap pertanyaan maksimal 12 pilihan.");

  const allowed = allowedValues(dimension);
  const options: QuizOption[] = [];
  for (const [index, raw] of value.entries()) {
    const item = asObject(raw);
    const valueText = text(item.value, `Nilai pilihan ke-${index + 1}`, 1, 40);
    if (!/^[a-z0-9_]+$/.test(valueText)) {
      throw new ApiError(422, "Nilai pilihan hanya boleh huruf kecil, angka, dan garis bawah.");
    }
    if (allowed && !allowed.includes(valueText)) {
      throw new ApiError(
        422,
        `Nilai "${valueText}" tidak sesuai dimensi. Gunakan salah satu: ${allowed.join(", ")}.`,
      );
    }
    if (options.some((option) => option.value === valueText)) {
      throw new ApiError(422, "Nilai pilihan tidak boleh duplikat.");
    }
    const label = text(item.label, "Label pilihan", 1, 80);
    const hint = optionalText(item.hint, "Petunjuk pilihan", 120);
    options.push(hint ? { value: valueText, label, hint } : { value: valueText, label });
  }
  return options;
}

export function validateQuizQuestionCreate(body: unknown): QuizQuestionInput {
  const data = asObject(body);
  const key = text(data.key, "Kunci pertanyaan", 2, 40).toLowerCase();
  if (!KEY_PATTERN.test(key)) {
    throw new ApiError(422, "Kunci pertanyaan harus huruf kecil, angka, atau garis bawah.");
  }
  const title = text(data.title, "Judul pertanyaan", 5, 160);
  const help = optionalText(data.help, "Penjelasan pertanyaan", 300);
  const type = oneOf<"single" | "multi">(data.type, "Tipe pertanyaan", ["single", "multi"]);
  const dimension = oneOf<QuizDimension>(data.dimension, "Dimensi rekomendasi", QUIZ_DIMENSIONS);
  const weight = integer(data.weight ?? 1, "Bobot", 0, 10);
  const options = parseOptions(data.options, dimension);
  const maxSelectRaw = data.max_select === undefined ? 1 : integer(data.max_select, "Maksimal pilihan", 1, 12);
  const max_select = type === "single" ? 1 : Math.min(maxSelectRaw, options.length);
  const is_active = data.is_active === undefined ? true : boolean(data.is_active, "Status aktif");

  return {
    key,
    step: 1,
    title,
    help,
    type,
    dimension,
    weight,
    max_select,
    options,
    is_active,
  };
}

export function validateQuizQuestionUpdate(body: unknown): Partial<QuizQuestionInput> {
  const data = asObject(body);
  const update: Partial<QuizQuestionInput> = {};

  if ("title" in data) update.title = text(data.title, "Judul pertanyaan", 5, 160);
  if ("help" in data) update.help = optionalText(data.help, "Penjelasan pertanyaan", 300);
  if ("type" in data) update.type = oneOf<"single" | "multi">(data.type, "Tipe pertanyaan", ["single", "multi"]);
  if ("dimension" in data) {
    update.dimension = oneOf<QuizDimension>(data.dimension, "Dimensi rekomendasi", QUIZ_DIMENSIONS);
  }
  if ("weight" in data) update.weight = integer(data.weight, "Bobot", 0, 10);
  if ("is_active" in data) update.is_active = boolean(data.is_active, "Status aktif");
  if ("options" in data) {
    const dimension = update.dimension ?? oneOf<QuizDimension>(data.dimension, "Dimensi rekomendasi", QUIZ_DIMENSIONS);
    update.options = parseOptions(data.options, dimension);
  }
  if ("max_select" in data) {
    update.max_select = integer(data.max_select, "Maksimal pilihan", 1, 12);
  }

  if (Object.keys(update).length === 0) {
    throw new ApiError(422, "Tidak ada data pertanyaan yang dikirim untuk diubah.");
  }
  return update;
}

/** Susun ulang langkah pertanyaan sesuai urutan key yang dikirim admin. */
export function validateQuizReorder(body: unknown): string[] {
  const data = asObject(body);
  if (!Array.isArray(data.keys)) throw new ApiError(422, "Urutan pertanyaan wajib dikirim.");
  const keys: string[] = [];
  for (const key of data.keys) {
    if (typeof key !== "string" || key.length === 0) {
      throw new ApiError(422, "Urutan pertanyaan tidak valid.");
    }
    if (keys.includes(key)) throw new ApiError(422, "Urutan pertanyaan tidak boleh duplikat.");
    keys.push(key);
  }
  if (keys.length === 0) throw new ApiError(422, "Urutan pertanyaan tidak boleh kosong.");
  return keys;
}

// ---------------------------------------------------------------- aturan rekomendasi (admin)

const RULE_DIMENSIONS = ["skin_type", "concern", "need", "sensitivity", "texture"] as const;

export type RuleInput = {
  name: string;
  dimension: (typeof RULE_DIMENSIONS)[number];
  value: string;
  bonus: number;
  reason: string;
  is_active: boolean;
  product_ids: number[];
};

function ruleDimension(value: unknown): RuleInput["dimension"] {
  return oneOf(value, "Dimensi aturan", RULE_DIMENSIONS);
}

function ruleValue(value: unknown, dimension: RuleInput["dimension"]): string {
  const textValue = text(value, "Nilai jawaban", 1, 40).toLowerCase();
  const allowed = allowedValues(dimension);
  if (allowed && !allowed.includes(textValue)) {
    throw new ApiError(
      422,
      `Nilai "${textValue}" tidak sesuai dimensi. Gunakan salah satu: ${allowed.join(", ")}.`,
    );
  }
  return textValue;
}

function decimal(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ApiError(422, `${label} harus berupa angka.`);
  }
  if (value < min || value > max) {
    throw new ApiError(422, `${label} harus di antara ${min} dan ${max}.`);
  }
  return Math.round(value * 100) / 100;
}

function productIds(value: unknown): number[] {
  if (!Array.isArray(value)) throw new ApiError(422, "Produk aturan harus berupa daftar.");
  const ids: number[] = [];
  for (const item of value) {
    if (typeof item !== "number" || !Number.isInteger(item) || item <= 0) {
      throw new ApiError(422, "Daftar produk berisi ID yang tidak valid.");
    }
    if (!ids.includes(item)) ids.push(item);
  }
  if (ids.length === 0) throw new ApiError(422, "Pilih minimal satu produk untuk aturan ini.");
  if (ids.length > 200) throw new ApiError(422, "Satu aturan maksimal memuat 200 produk.");
  return ids;
}

export function validateRuleCreate(body: unknown): RuleInput {
  const data = asObject(body);
  const name = text(data.name, "Nama aturan", 3, 120);
  const dimension = ruleDimension(data.dimension);
  const value = ruleValue(data.value, dimension);
  const bonus = decimal(data.bonus ?? 1, "Bonus skor", 0, 5);
  const reason = optionalText(data.reason, "Alasan aturan", 200);
  const is_active = data.is_active === undefined ? true : boolean(data.is_active, "Status aktif");
  const ids = productIds(data.product_ids);

  return { name, dimension, value, bonus, reason, is_active, product_ids: ids };
}

export function validateRuleUpdate(body: unknown): Partial<RuleInput> {
  const data = asObject(body);
  const update: Partial<RuleInput> = {};

  if ("name" in data) update.name = text(data.name, "Nama aturan", 3, 120);
  if ("bonus" in data) update.bonus = decimal(data.bonus, "Bonus skor", 0, 5);
  if ("reason" in data) update.reason = optionalText(data.reason, "Alasan aturan", 200);
  if ("is_active" in data) update.is_active = boolean(data.is_active, "Status aktif");
  if ("product_ids" in data) update.product_ids = productIds(data.product_ids);
  if ("dimension" in data || "value" in data) {
    if (!("dimension" in data) || !("value" in data)) {
      throw new ApiError(422, "Dimensi dan nilai aturan harus diubah bersamaan.");
    }
    const dimension = ruleDimension(data.dimension);
    update.dimension = dimension;
    update.value = ruleValue(data.value, dimension);
  }

  if (Object.keys(update).length === 0) {
    throw new ApiError(422, "Tidak ada data aturan yang dikirim untuk diubah.");
  }
  return update;
}

// ---------------------------------------------------------------- util

export function parseId(value: string): number {
  if (!/^\d+$/.test(value)) throw new ApiError(400, "ID tidak valid.");
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new ApiError(400, "ID tidak valid.");
  return id;
}
