import type {
  Category,
  Concern,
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
  skin_types: SkinType[];
  concerns: Concern[];
  ingredients: string[];
  texture: Texture;
  fragrance_free: boolean;
  alcohol_free: boolean;
  popularity: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

/** Jawaban kuesioner yang sudah tervalidasi. */
export type QuizAnswers = {
  skin_type: SkinType;
  concerns: Concern[];
  sensitivity: Sensitivity;
  budget_max: number | null;
  texture_pref: TexturePref;
  prefer_fragrance_free: boolean;
  had_irritation: boolean;
};

export type RecommendationMode = "cosine" | "popular_fallback" | "no_candidate";

export type RecommendedItem = {
  rank: number;
  product: Product;
  /** 0..1 hasil cosine similarity; null untuk mode popular_fallback */
  score: number | null;
  /** 0..100; null untuk mode popular_fallback */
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
  skin_type: SkinType;
  concerns: Concern[];
  sensitivity: Sensitivity;
  budget_max: number | null;
  texture_pref: TexturePref;
  prefer_fragrance_free: boolean;
  had_irritation: boolean;
  result_mode: RecommendationMode;
  created_at: string;
};

export type AssessmentItem = {
  rank: number;
  score: number | null;
  matchPercent: number | null;
  reasons: string[];
  product: Product;
  feedbackRating: number | null;
};

export type AssessmentSummary = {
  id: number;
  skin_type: SkinType;
  concerns: Concern[];
  result_mode: RecommendationMode;
  created_at: string;
  item_count: number;
  rating_count: number;
  top_product_name: string | null;
  top_product_brand: string | null;
};
