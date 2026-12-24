"use client";

import Image from "next/image";
import { useState } from "react";
import { Search } from "lucide-react";
import { CATEGORY_LABELS, TEXTURE_LABELS } from "@/lib/labels";
import type { Product } from "@/lib/types";

/**
 * Daftar centang produk untuk aturan rekomendasi.
 * Sengaja sederhana: cari, pilih semua hasil pencarian, atau kosongkan.
 */
export default function RuleProductPicker({
  products,
  selectedIds,
  onChange,
  disabled = false,
}: {
  products: Product[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (!needle) return true;
    const category = CATEGORY_LABELS[product.category].toLowerCase();
    return (
      product.name.toLowerCase().includes(needle) ||
      product.brand.toLowerCase().includes(needle) ||
      category.includes(needle)
    );
  });

  function toggle(id: number) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  function selectAllFiltered() {
    const merged = [...selectedIds];
    for (const product of filtered) {
      if (!merged.includes(product.id)) merged.push(product.id);
    }
    onChange(merged);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-pink-soft/60 p-2.5">
        <div className="relative min-w-[170px] flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="field-input !py-1.5 !pl-8 !text-xs"
            placeholder="Cari produk atau kategori…"
            aria-label="Cari produk untuk aturan"
          />
        </div>
        <button
          type="button"
          onClick={selectAllFiltered}
          disabled={disabled || filtered.length === 0}
          className="btn btn-outline btn-sm"
        >
          Pilih semua
        </button>
        <button
          type="button"
          onClick={() => onChange([])}
          disabled={disabled || selectedIds.length === 0}
          className="btn btn-ghost btn-sm"
        >
          Kosongkan
        </button>
      </div>

      <div className="max-h-64 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <p className="p-3 text-center text-xs text-ink-soft">
            Tidak ada produk yang cocok dengan pencarian.
          </p>
        ) : (
          filtered.map((product) => {
            const checked = selectedIds.includes(product.id);
            return (
              <label
                key={product.id}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg p-2 transition ${
                  checked ? "bg-pink-soft" : "hover:bg-bg"
                } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggle(product.id)}
                  className="h-4 w-4 shrink-0 accent-[#e97b9d]"
                />
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      unoptimized
                      alt=""
                      fill
                      sizes="36px"
                      className="object-contain p-0.5"
                    />
                  ) : (
                    <span className="block h-full w-full bg-pink-soft" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">
                    {product.name}
                  </span>
                  <span className="block text-[11px] text-ink-soft">
                    {CATEGORY_LABELS[product.category]} · tekstur{" "}
                    {TEXTURE_LABELS[product.texture].toLowerCase()}
                    {product.is_active ? "" : " · nonaktif"}
                  </span>
                </span>
              </label>
            );
          })
        )}
      </div>

      <div className="border-t border-line px-3 py-2 text-xs text-ink-soft">
        <strong className="text-ink">{selectedIds.length}</strong> produk dipilih
        {filtered.length !== products.length ? ` · ${filtered.length} hasil pencarian` : ""}
      </div>
    </div>
  );
}
