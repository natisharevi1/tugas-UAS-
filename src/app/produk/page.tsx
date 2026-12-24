"use client";

import { useEffect, useMemo, useState } from "react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/lib/labels";
import type { Product } from "@/lib/types";

type Filter = "semua" | Category;

export default function ProdukPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("semua");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/products", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          products?: Product[];
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "Gagal memuat produk.");
        return data.products ?? [];
      })
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat produk.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (filter !== "semua" && product.category !== filter) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
  }, [products, filter, query]);

  const countByCategory = useMemo(() => {
    const counts: Record<string, number> = { semua: products.length };
    for (const category of CATEGORIES) {
      counts[category] = products.filter((p) => p.category === category).length;
    }
    return counts;
  }, [products]);

  return (
    <div className="page-wrap py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Katalog
          </span>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Katalog produk perawatan kulit
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
            Seluruh produk aktif yang tersedia di sistem. Data katalog bersifat dummy untuk
            keperluan prototipe akademik.
          </p>
        </div>
        <div className="w-full md:max-w-xs">
          <label htmlFor="cari" className="sr-only">
            Cari produk
          </label>
          <input
            id="cari"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, merek, atau deskripsi..."
            className="field-input"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
        <button
          type="button"
          aria-pressed={filter === "semua"}
          onClick={() => setFilter("semua")}
          className="option-pill !px-4 !py-1.5 !text-sm"
        >
          Semua <span className="ml-1 text-xs text-stone-500">({countByCategory.semua})</span>
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={filter === category}
            onClick={() => setFilter(category)}
            className="option-pill !px-4 !py-1.5 !text-sm"
          >
            {CATEGORY_LABELS[category]}{" "}
            <span className="ml-1 text-xs text-stone-500">({countByCategory[category]})</span>
          </button>
        ))}
      </div>

      <div className="mt-7">
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Memuat produk">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="card p-4">
                <div className="skeleton h-28 w-full" />
                <div className="skeleton mt-4 h-3 w-20" />
                <div className="skeleton mt-2 h-5 w-3/4" />
                <div className="skeleton mt-2 h-4 w-1/3" />
                <div className="skeleton mt-3 h-12 w-full" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <Alert type="error">
            {error}{" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => window.location.reload()}
            >
              Muat ulang
            </button>
          </Alert>
        )}

        {!loading && !error && products.length === 0 && (
          <EmptyState
            icon="🫙"
            title="Belum ada produk aktif"
            description="Admin belum menambahkan produk ke katalog. Silakan kembali lagi nanti."
          />
        )}

        {!loading && !error && products.length > 0 && visible.length === 0 && (
          <EmptyState
            icon="🔍"
            title="Tidak ada produk yang cocok"
            description="Coba ubah kata kunci pencarian atau pilih kategori lain."
          />
        )}

        {!loading && !error && visible.length > 0 && (
          <>
            <p className="mb-4 text-sm text-stone-600">
              Menampilkan <strong>{visible.length}</strong> produk
              {filter !== "semua" && (
                <>
                  {" "}
                  pada kategori <strong>{CATEGORY_LABELS[filter]}</strong>
                </>
              )}
              .
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
