"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, Sparkles, SlidersHorizontal } from "lucide-react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import ProductCard from "@/components/ProductCard";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  type Category,
  type SkinType,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

type CategoryFilter = "semua" | Category;
type SkinFilter = "semua" | SkinType;

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("semua");
  const [skin, setSkin] = useState<SkinFilter>("semua");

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
      if (category !== "semua" && product.category !== category) return false;
      if (skin !== "semua" && !product.skin_types.includes(skin)) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        CATEGORY_LABELS[product.category].toLowerCase().includes(q)
      );
    });
  }, [products, category, skin, query]);

  const featured = products.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="hero-wash border-b border-line">
        <div className="page-wrap grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div className="rise-in">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-dark">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Emina × SkinMatch
            </span>
            <h1 className="mt-4 max-w-xl font-display text-[2.15rem] font-bold leading-[1.12] tracking-tight sm:text-[2.7rem] lg:text-[3rem]">
              Kenali kulitmu.
              <br />
              Temukan <span className="text-rose">skincare-mu</span>.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft">
              Jawab kuesioner singkat, lalu lihat produk Emina yang paling sesuai dengan jenis
              kulit, keluhan, dan kebutuhanmu. Praktis, personal, dan tanpa checkout.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/kuesioner" className="btn btn-primary">
                Mulai Kuesioner
              </Link>
              <a href="#katalog" className="btn btn-outline">
                Lihat Katalog
              </a>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-soft">
              <span>✓ Gratis dengan akun</span>
              <span>✓ Rekomendasi + alasan</span>
              <span>✓ Panduan, bukan diagnosis medis</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md rise-in delay-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="card overflow-hidden bg-white p-3">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
                  {featured[0]?.image_url && (
                    <Image
                      src={featured[0].image_url}
                      unoptimized
                      alt={featured[0].name}
                      fill
                      sizes="220px"
                      className="object-contain p-3"
                    />
                  )}
                </div>
                <p className="mt-2 line-clamp-1 text-xs font-medium">{featured[0]?.name ?? "Emina"}</p>
              </div>
              <div className="card mt-6 overflow-hidden bg-white p-3">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-lavender-soft">
                  {featured[1]?.image_url && (
                    <Image
                      src={featured[1].image_url}
                      unoptimized
                      alt={featured[1].name}
                      fill
                      sizes="220px"
                      className="object-contain p-3"
                    />
                  )}
                </div>
                <p className="mt-2 line-clamp-1 text-xs font-medium">{featured[1]?.name ?? "Emina"}</p>
              </div>
            </div>
            <div className="card absolute -bottom-5 left-1/2 flex w-[86%] -translate-x-1/2 items-center gap-3 bg-white p-3 shadow-lg">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose text-white">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-dark">
                  Personal match
                </p>
                <p className="truncate text-xs text-ink-soft">
                  3 rekomendasi produk sesuai profil kulitmu
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Katalog */}
      <section id="katalog" className="page-wrap scroll-mt-20 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Katalog</span>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Pilihan produk Emina
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Cari berdasarkan nama produk, kategori, atau jenis kulit yang cocok.
            </p>
          </div>
          <label className="relative w-full sm:max-w-xs">
            <span className="sr-only">Cari produk</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk Emina..."
              className="field-input pl-9"
            />
          </label>
        </div>

        <div className="mt-5 space-y-2.5">
          <div className="flex items-start gap-2">
            <span className="mt-1.5 hidden shrink-0 items-center gap-1 text-xs font-semibold uppercase tracking-wide text-ink-soft sm:flex">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Kategori
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter kategori">
              <button
                type="button"
                aria-pressed={category === "semua"}
                onClick={() => setCategory("semua")}
                className="option-pill !px-3 !py-1.5 !text-xs"
              >
                Semua
              </button>
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className="option-pill !px-3 !py-1.5 !text-xs"
                >
                  {CATEGORY_LABELS[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span className="mt-1.5 hidden shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-soft sm:block sm:w-[74px]">
              Kulit
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter jenis kulit">
              <button
                type="button"
                aria-pressed={skin === "semua"}
                onClick={() => setSkin("semua")}
                className="option-pill !px-3 !py-1.5 !text-xs"
              >
                Semua kulit
              </button>
              {SKIN_TYPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={skin === item}
                  onClick={() => setSkin(item)}
                  className="option-pill !px-3 !py-1.5 !text-xs"
                >
                  {SKIN_TYPE_LABELS[item]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6">
          {loading && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Memuat produk">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="card p-4">
                  <div className="skeleton aspect-[4/3] w-full" />
                  <div className="skeleton mt-3 h-3 w-20" />
                  <div className="skeleton mt-2 h-4 w-3/4" />
                  <div className="skeleton mt-2 h-5 w-1/3" />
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
              title="Belum ada produk aktif"
              description="Admin belum menambahkan produk ke katalog. Silakan kembali lagi nanti."
            />
          )}

          {!loading && !error && products.length > 0 && visible.length === 0 && (
            <EmptyState
              title="Tidak ada produk yang cocok"
              description="Coba ubah kata kunci atau filter kategori dan jenis kulit."
            />
          )}

          {!loading && !error && visible.length > 0 && (
            <>
              <p className="mb-3 text-sm text-ink-soft">
                Menampilkan <strong className="text-ink">{visible.length}</strong> produk
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Ajakan kuesioner */}
      <section className="page-wrap pb-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-pink p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              Masih bingung pilih yang mana?
            </h2>
            <p className="mt-1 text-sm text-rose-ink">
              Isi kuesioner 4 langkah dan dapatkan rekomendasi yang lebih personal.
            </p>
          </div>
          <Link href="/kuesioner" className="btn btn-primary shrink-0">
            Mulai Kuesioner
          </Link>
        </div>
      </section>
    </>
  );
}
