"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Eye, ImageIcon, Search, X } from "lucide-react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  CONCERN_LABELS,
  NEED_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  TEXTURE_LABELS,
  formatRupiah,
  type Category,
  type SkinType,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

export default function AdminKatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"semua" | Category>("semua");
  const [skin, setSkin] = useState<"semua" | SkinType>("semua");
  const [detail, setDetail] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products", { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as {
          products?: Product[];
          error?: string;
        };
        if (res.status === 401 || res.status === 403) {
          if (active) setForbidden(true);
          return null;
        }
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat katalog.");
        return body.products ?? [];
      })
      .then((list) => {
        if (list && active) setProducts(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat katalog.");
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
  }, [products, query, category, skin]);

  if (forbidden) {
    return (
      <div className="mx-auto max-w-md py-14">
        <Alert type="warning">
          Halaman ini hanya untuk admin.{" "}
          <Link href="/login" className="font-semibold underline">
            Masuk sebagai admin
          </Link>
          .
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Katalog</span>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Katalog produk
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Tampilan katalog seperti yang dilihat pengguna, termasuk produk nonaktif.
          </p>
        </div>
        <Link href="/admin/produk" className="btn btn-outline btn-sm">
          Kelola produk
        </Link>
      </div>

      <div className="card mt-4 p-4">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <label className="relative">
            <span className="sr-only">Cari produk</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk..."
              className="field-input pl-9"
            />
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as "semua" | Category)}
            className="field-input"
            aria-label="Filter kategori"
          >
            <option value="semua">Semua kategori</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {CATEGORY_LABELS[item]}
              </option>
            ))}
          </select>
          <select
            value={skin}
            onChange={(event) => setSkin(event.target.value as "semua" | SkinType)}
            className="field-input"
            aria-label="Filter jenis kulit"
          >
            <option value="semua">Semua jenis kulit</option>
            {SKIN_TYPES.map((item) => (
              <option key={item} value={item}>
                {SKIN_TYPE_LABELS[item]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card p-4">
              <div className="skeleton aspect-[4/3] w-full" />
              <div className="skeleton mt-3 h-4 w-3/4" />
              <div className="skeleton mt-2 h-4 w-1/3" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <Alert type="error" className="mt-5">
          {error}
        </Alert>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="Tidak ada produk"
            description="Ubah filter atau tambah produk baru lewat menu Kelola Produk."
          />
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <>
          <p className="mt-4 text-sm text-ink-soft">
            Menampilkan <strong className="text-ink">{visible.length}</strong> produk
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((product) => (
              <article key={product.id} className="card card-lift flex flex-col overflow-hidden">
                <div className="relative aspect-[4/3] w-full bg-white">
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      unoptimized
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-contain p-4"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-rose/50">
                      <ImageIcon className="h-9 w-9" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 chip chip-rose">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                  {!product.is_active && (
                    <span className="absolute right-3 top-3 chip chip-ink">Nonaktif</span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="line-clamp-2 font-display text-sm font-semibold leading-snug">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft">
                    {product.skin_types.map((item) => SKIN_TYPE_LABELS[item]).join(", ")}
                  </p>
                  <p className="mt-2 font-display text-sm font-bold text-rose-dark">
                    {formatRupiah(product.price)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDetail(product)}
                    className="btn btn-outline btn-sm mt-3 w-full"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Lihat detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-title"
        >
          <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="chip chip-rose">{CATEGORY_LABELS[detail.category]}</span>
                <h2 id="detail-title" className="mt-2 font-display text-xl font-bold">
                  {detail.name}
                </h2>
                <p className="mt-1 font-display text-lg font-bold text-rose-dark">
                  {formatRupiah(detail.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="btn btn-ghost btn-sm"
                aria-label="Tutup detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
                {detail.image_url ? (
                  <Image
                    src={detail.image_url}
                    unoptimized
                    alt={detail.name}
                    fill
                    sizes="180px"
                    className="object-contain p-3"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-rose/50">
                    <ImageIcon className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="text-sm leading-relaxed text-ink-soft">
                <p>{detail.description}</p>
                <p className="mt-2">
                  <span className="font-semibold text-ink">Tekstur: </span>
                  {TEXTURE_LABELS[detail.texture]} · {detail.fragrance_free ? "Bebas parfum" : "Berparfum"} ·{" "}
                  {detail.alcohol_free ? "Bebas alkohol" : "Beralkohol"}
                </p>
                <p className="mt-2">
                  <span className="font-semibold text-ink">Status: </span>
                  {detail.is_active ? "Aktif" : "Nonaktif"}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-wide text-ink">
                  Manfaat
                </p>
                <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-ink-soft">
                  {detail.benefits.length > 0 ? (
                    detail.benefits.map((item) => <li key={item}>{item}</li>)
                  ) : (
                    <li>Belum dicantumkan</li>
                  )}
                </ul>
              </div>
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-wide text-ink">
                  Kandungan
                </p>
                <p className="mt-1.5 text-ink-soft">
                  {detail.ingredients.length > 0 ? detail.ingredients.join(", ") : "Belum dicantumkan"}
                </p>
              </div>
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-wide text-ink">
                  Cocok untuk
                </p>
                <p className="mt-1.5 text-ink-soft">
                  {detail.skin_types.map((item) => SKIN_TYPE_LABELS[item]).join(", ")}
                </p>
              </div>
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-wide text-ink">
                  Keluhan &amp; kebutuhan
                </p>
                <p className="mt-1.5 text-ink-soft">
                  {detail.concerns.map((item) => CONCERN_LABELS[item]).join(", ") || "—"}
                  {" · "}
                  {detail.needs.map((item) => NEED_LABELS[item]).join(", ") || "—"}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Link href="/admin/produk" className="btn btn-outline btn-sm">
                Kelola produk
              </Link>
              <button type="button" onClick={() => setDetail(null)} className="btn btn-primary btn-sm">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
