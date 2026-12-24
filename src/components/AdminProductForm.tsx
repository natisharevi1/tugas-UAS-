"use client";

import { useState } from "react";
import Alert from "@/components/Alert";
import {
  BRANDS,
  CATEGORIES,
  CATEGORY_LABELS,
  CONCERNS,
  CONCERN_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  TEXTURES,
  TEXTURE_LABELS,
  type Category,
  type Concern,
  type SkinType,
  type Texture,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

export type ProductFormValues = {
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

const DEFAULT_VALUES: ProductFormValues = {
  name: "",
  brand: "L'Oréal Paris",
  category: "cleanser",
  price: 100000,
  description: "",
  skin_types: [],
  concerns: [],
  ingredients: [],
  texture: "light",
  fragrance_free: true,
  alcohol_free: true,
  popularity: 50,
  is_active: true,
};

function productToValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    description: product.description,
    skin_types: [...product.skin_types],
    concerns: [...product.concerns],
    ingredients: [...product.ingredients],
    texture: product.texture,
    fragrance_free: product.fragrance_free,
    alcohol_free: product.alcohol_free,
    popularity: product.popularity,
    is_active: product.is_active,
  };
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export default function AdminProductForm({
  product,
  onSaved,
  onCancel,
}: {
  /** Jika diisi -> mode edit. Jika kosong -> mode tambah. */
  product?: Product;
  onSaved: (product: Product, mode: "created" | "updated") => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<ProductFormValues>(
    product ? productToValues(product) : DEFAULT_VALUES,
  );
  const [ingredientsText, setIngredientsText] = useState(
    product ? product.ingredients.join(", ") : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (values.name.trim().length < 2) return setError("Nama produk minimal 2 karakter.");
    if (values.brand.trim().length < 1) return setError("Merek wajib diisi.");
    if (!Number.isInteger(values.price) || values.price < 1000) {
      return setError("Harga minimal Rp1.000.");
    }
    if (values.description.trim().length < 5) return setError("Deskripsi minimal 5 karakter.");
    if (values.skin_types.length === 0) return setError("Pilih minimal 1 jenis kulit yang cocok.");
    if (!Number.isInteger(values.popularity) || values.popularity < 0) {
      return setError("Skor popularitas harus bilangan bulat ≥ 0.");
    }

    const ingredients = ingredientsText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const payload = { ...values, ingredients };

    setSaving(true);
    try {
      const res = await fetch(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        {
          method: product ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        product?: Product;
        error?: string;
      };
      if (!res.ok || !data.product) {
        setError(data.error ?? "Gagal menyimpan produk.");
        return;
      }
      onSaved(data.product, product ? "updated" : "created");
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && <Alert type="error">{error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="p-name" className="field-label">
            Nama produk
          </label>
          <input
            id="p-name"
            type="text"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            className="field-input"
            placeholder="Contoh: Hydrating Facial Cleanser"
          />
        </div>

        <div>
          <label htmlFor="p-brand" className="field-label">
            Merek
          </label>
          <input
            id="p-brand"
            type="text"
            list="brand-options"
            value={values.brand}
            onChange={(e) => set("brand", e.target.value)}
            className="field-input"
          />
          <datalist id="brand-options">
            {BRANDS.map((brand) => (
              <option key={brand} value={brand} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="p-category" className="field-label">
            Kategori
          </label>
          <select
            id="p-category"
            value={values.category}
            onChange={(e) => set("category", e.target.value as Category)}
            className="field-input"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="p-price" className="field-label">
            Harga (Rupiah)
          </label>
          <input
            id="p-price"
            type="number"
            min={1000}
            step={1000}
            value={values.price}
            onChange={(e) => set("price", Number(e.target.value))}
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="p-popularity" className="field-label">
            Skor popularitas (0–100000)
          </label>
          <input
            id="p-popularity"
            type="number"
            min={0}
            step={1}
            value={values.popularity}
            onChange={(e) => set("popularity", Number(e.target.value))}
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="p-desc" className="field-label">
            Deskripsi
          </label>
          <textarea
            id="p-desc"
            rows={3}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            className="field-input"
            placeholder="Manfaat dan karakteristik produk"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="p-ing" className="field-label">
            Kandungan utama (pisahkan dengan koma)
          </label>
          <input
            id="p-ing"
            type="text"
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            className="field-input"
            placeholder="Niacinamide, Hyaluronic Acid"
          />
        </div>
      </div>

      <fieldset>
        <legend className="field-label">Jenis kulit yang cocok (minimal 1)</legend>
        <div className="flex flex-wrap gap-2">
          {SKIN_TYPES.map((skin) => {
            const selected = values.skin_types.includes(skin);
            return (
              <button
                key={skin}
                type="button"
                aria-pressed={selected}
                onClick={() => set("skin_types", toggle(values.skin_types, skin))}
                className="option-pill !px-4 !py-1.5 !text-sm"
              >
                {SKIN_TYPE_LABELS[skin]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">Keluhan yang ditangani (boleh kosong)</legend>
        <div className="flex flex-wrap gap-2">
          {CONCERNS.map((concern) => {
            const selected = values.concerns.includes(concern);
            return (
              <button
                key={concern}
                type="button"
                aria-pressed={selected}
                onClick={() => set("concerns", toggle(values.concerns, concern))}
                className="option-pill !px-4 !py-1.5 !text-sm"
              >
                {CONCERN_LABELS[concern]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="p-texture" className="field-label">
            Tekstur
          </label>
          <select
            id="p-texture"
            value={values.texture}
            onChange={(e) => set("texture", e.target.value as Texture)}
            className="field-input"
          >
            {TEXTURES.map((texture) => (
              <option key={texture} value={texture}>
                {TEXTURE_LABELS[texture]}
              </option>
            ))}
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-[#d9cbbd] bg-white px-3 py-2.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={values.fragrance_free}
            onChange={(e) => set("fragrance_free", e.target.checked)}
            className="h-4 w-4 accent-[#b8894b]"
          />
          Bebas parfum
        </label>
        <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-[#d9cbbd] bg-white px-3 py-2.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={values.alcohol_free}
            onChange={(e) => set("alcohol_free", e.target.checked)}
            className="h-4 w-4 accent-[#b8894b]"
          />
          Bebas alkohol
        </label>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={values.is_active}
          onChange={(e) => set("is_active", e.target.checked)}
          className="h-4 w-4 accent-[#b8894b]"
        />
        Produk aktif (ditampilkan di katalog &amp; dipakai rekomendasi)
      </label>

      <div className="flex flex-wrap justify-end gap-2 border-t border-[#f0e6da] pt-4">
        <button type="button" onClick={onCancel} disabled={saving} className="btn btn-ghost">
          Batal
        </button>
        <button type="submit" disabled={saving} className="btn btn-gold">
          {saving ? "Menyimpan..." : product ? "Simpan perubahan" : "Tambah produk"}
        </button>
      </div>
    </form>
  );
}
