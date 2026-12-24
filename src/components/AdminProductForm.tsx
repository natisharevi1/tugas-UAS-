"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import Alert from "@/components/Alert";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  CONCERNS,
  CONCERN_LABELS,
  NEEDS,
  NEED_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  TEXTURES,
  TEXTURE_LABELS,
  type Category,
  type Concern,
  type Need,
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

const DEFAULT_VALUES: ProductFormValues = {
  name: "",
  brand: "Emina",
  category: "cleanser",
  price: 30000,
  description: "",
  benefits: [],
  skin_types: [],
  concerns: [],
  needs: [],
  ingredients: [],
  texture: "gel",
  fragrance_free: true,
  alcohol_free: true,
  popularity: 50,
  image_url: "",
  is_active: true,
};

function productToValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    description: product.description,
    benefits: [...product.benefits],
    skin_types: [...product.skin_types],
    concerns: [...product.concerns],
    needs: [...product.needs],
    ingredients: [...product.ingredients],
    texture: product.texture,
    fragrance_free: product.fragrance_free,
    alcohol_free: product.alcohol_free,
    popularity: product.popularity,
    image_url: product.image_url,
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
  product?: Product;
  onSaved: (product: Product, mode: "created" | "updated") => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<ProductFormValues>(
    product ? productToValues(product) : DEFAULT_VALUES,
  );
  const [benefitsText, setBenefitsText] = useState(product ? product.benefits.join("\n") : "");
  const [ingredientsText, setIngredientsText] = useState(
    product ? product.ingredients.join(", ") : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleUpload(file: File) {
    setError(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Gagal mengunggah gambar.");
        return;
      }
      set("image_url", data.url);
    } catch {
      setError("Tidak dapat mengunggah gambar. Coba lagi.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (values.name.trim().length < 2) return setError("Nama produk minimal 2 karakter.");
    if (!Number.isInteger(values.price) || values.price < 1000) {
      return setError("Harga minimal Rp1.000.");
    }
    if (values.description.trim().length < 5) return setError("Deskripsi minimal 5 karakter.");
    if (values.skin_types.length === 0) return setError("Pilih minimal 1 jenis kulit yang cocok.");

    const benefits = benefitsText
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
    const ingredients = ingredientsText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const payload = { ...values, benefits, ingredients };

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
      const data = (await res.json().catch(() => ({}))) as { product?: Product; error?: string };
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

      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div className="space-y-4">
          <div>
            <label htmlFor="p-name" className="field-label">
              Nama produk
            </label>
            <input
              id="p-name"
              type="text"
              value={values.name}
              onChange={(event) => set("name", event.target.value)}
              className="field-input"
              placeholder="Contoh: Bright Stuff Facial Cleanser 100ml"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-category" className="field-label">
                Kategori
              </label>
              <select
                id="p-category"
                value={values.category}
                onChange={(event) => set("category", event.target.value as Category)}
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
                step={500}
                value={values.price}
                onChange={(event) => set("price", Number(event.target.value))}
                className="field-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="p-desc" className="field-label">
              Deskripsi
            </label>
            <textarea
              id="p-desc"
              rows={3}
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
              className="field-input"
              placeholder="Manfaat utama dan karakteristik produk"
            />
          </div>

          <div>
            <label htmlFor="p-benefits" className="field-label">
              Manfaat (satu per baris, maksimal 10)
            </label>
            <textarea
              id="p-benefits"
              rows={3}
              value={benefitsText}
              onChange={(event) => setBenefitsText(event.target.value)}
              className="field-input"
              placeholder={"Membersihkan wajah dari debu dan minyak\nMembantu mencerahkan kulit kusam"}
            />
          </div>

          <div>
            <label htmlFor="p-ing" className="field-label">
              Kandungan utama (pisahkan dengan koma)
            </label>
            <input
              id="p-ing"
              type="text"
              value={ingredientsText}
              onChange={(event) => setIngredientsText(event.target.value)}
              className="field-input"
              placeholder="Niacinamide, Oxyceramide"
            />
          </div>
        </div>

        <div className="space-y-3">
          <p className="field-label">Gambar produk</p>
          <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-white">
            {values.image_url ? (
              <Image
                src={values.image_url}
                unoptimized
                alt="Pratinjau gambar produk"
                fill
                sizes="260px"
                className="object-contain p-3"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1 text-rose/60">
                <ImagePlus className="h-8 w-8" aria-hidden="true" />
                <span className="text-xs">Belum ada gambar</span>
              </div>
            )}
          </div>
          <input
            type="url"
            value={values.image_url}
            onChange={(event) => set("image_url", event.target.value)}
            className="field-input"
            placeholder="https://... atau /products/nama.png"
            aria-label="URL gambar produk"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleUpload(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="btn btn-outline btn-sm w-full"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {uploading ? "Mengunggah..." : "Unggah gambar (maks 2 MB)"}
          </button>
          <p className="text-[11px] leading-relaxed text-ink-soft">
            PNG/JPG/WEBP. Unggahan lokal cocok untuk pengembangan; di hosting serverless gunakan
            URL gambar.
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="field-label">Jenis kulit yang cocok (minimal 1)</legend>
        <div className="flex flex-wrap gap-1.5">
          {SKIN_TYPES.map((skin) => (
            <button
              key={skin}
              type="button"
              aria-pressed={values.skin_types.includes(skin)}
              onClick={() => set("skin_types", toggle(values.skin_types, skin))}
              className="option-pill !px-3 !py-1.5 !text-xs"
            >
              {SKIN_TYPE_LABELS[skin]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">Keluhan yang ditangani (boleh kosong)</legend>
        <div className="flex flex-wrap gap-1.5">
          {CONCERNS.map((concern) => (
            <button
              key={concern}
              type="button"
              aria-pressed={values.concerns.includes(concern)}
              onClick={() => set("concerns", toggle(values.concerns, concern))}
              className="option-pill !px-3 !py-1.5 !text-xs"
            >
              {CONCERN_LABELS[concern]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">Kebutuhan skincare (boleh kosong)</legend>
        <div className="flex flex-wrap gap-1.5">
          {NEEDS.map((need) => (
            <button
              key={need}
              type="button"
              aria-pressed={values.needs.includes(need)}
              onClick={() => set("needs", toggle(values.needs, need))}
              className="option-pill !px-3 !py-1.5 !text-xs"
            >
              {NEED_LABELS[need]}
            </button>
          ))}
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
            onChange={(event) => set("texture", event.target.value as Texture)}
            className="field-input"
          >
            {TEXTURES.map((texture) => (
              <option key={texture} value={texture}>
                {TEXTURE_LABELS[texture]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="p-popularity" className="field-label">
            Popularitas (0–100)
          </label>
          <input
            id="p-popularity"
            type="number"
            min={0}
            max={100}
            value={values.popularity}
            onChange={(event) => set("popularity", Number(event.target.value))}
            className="field-input"
          />
        </div>
        <div className="flex flex-col justify-end gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={values.fragrance_free}
              onChange={(event) => set("fragrance_free", event.target.checked)}
              className="h-4 w-4 accent-[#e97b9d]"
            />
            Bebas parfum
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={values.alcohol_free}
              onChange={(event) => set("alcohol_free", event.target.checked)}
              className="h-4 w-4 accent-[#e97b9d]"
            />
            Bebas alkohol
          </label>
        </div>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={values.is_active}
          onChange={(event) => set("is_active", event.target.checked)}
          className="h-4 w-4 accent-[#e97b9d]"
        />
        Produk aktif (tampil di katalog &amp; dipakai rekomendasi)
      </label>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <button type="button" onClick={onCancel} disabled={saving} className="btn btn-ghost">
          Batal
        </button>
        <button type="submit" disabled={saving || uploading} className="btn btn-primary">
          {saving ? "Menyimpan..." : product ? "Simpan perubahan" : "Tambah produk"}
        </button>
      </div>
    </form>
  );
}
