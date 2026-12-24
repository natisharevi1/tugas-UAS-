import type {
  Category,
  Concern,
  Need,
  Sensitivity,
  SkinType,
  Texture,
  TexturePref,
} from "./labels";

export type Role = "user" | "admin";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

export type Product = {
  id: number;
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
  created_at?: string;
  updated_at?: string;
};

export type AnswerValue = string | string[] | null;
export type AnswerMap = Record<string, AnswerValue>;

/** Profil yang diturunkan dari jawaban kuesioner dinamis. */
export type SkinProfile = {
  skin_type: SkinType | null;
  concerns: Concern[];
  need: Need | null;
  texture_pref: TexturePref | null;
  sensitivity: Sensitivity | null;
};

export type RecommendationMode = "rule_match" | "popular_fallback" | "no_candidate";

/** Dimensi jawaban yang boleh dipakai oleh aturan rekomendasi admin. */
export type RuleDimension = "skin_type" | "concern" | "need" | "sensitivity" | "texture";

/** Aturan bonus yang dibuat admin: jawaban tertentu memprioritaskan produk tertentu. */
export type RecommendationRule = {
  id: number;
  name: string;
  dimension: RuleDimension;
  value: string;
  bonus: number;
  reason: string;
  is_active: boolean;
  product_ids: number[];
  created_at?: string;
  updated_at?: string;
};

export type RecommendedItem = {
  rank: number;
  product: Product;
  /** Skor 0..1 (hasil aturan berbobot); null untuk fallback populer. */
  score: number | null;
  matchPercent: number | null;
  reasons: string[];
};

export type RecommendationResult = {
  mode: RecommendationMode;
  items: RecommendedItem[];
  message?: string;
};

/** Hasil di halaman /hasil/[id] */
export type AssessmentDetail = {
  id: number;
  user_id: number;
  answers: AnswerMap;
  profile: SkinProfile;
  result_mode: RecommendationMode;
  created_at: string;
};

export type AssessmentItem = {
  rank: number;
  score: number | null;
  matchPercent: number | null;
  reasons: string[];
  product: Product;
};

export type AssessmentSummary = {
  id: number;
  answers: AnswerMap;
  profile: SkinProfile;
  result_mode: RecommendationMode;
  created_at: string;
  item_count: number;
  top_product_name: string | null;
  top_product_image: string | null;
};

/** Satu langkah pada panduan rutinitas pagi/malam. */
export type RoutineStep = {
  order: number;
  category: Category;
  product: Product;
  /** "recommendation" = produk dari hasil kuesioner; "complement" = pelengkap rutinitas. */
  source: "recommendation" | "complement";
  note: string;
};

export type RoutinePlan = {
  morning: RoutineStep[];
  night: RoutineStep[];
};
