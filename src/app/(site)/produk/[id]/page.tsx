"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, ImageIcon, Leaf, Sparkles } from "lucide-react";
import Alert from "@/components/Alert";
import {
  CATEGORY_LABELS,
  CONCERN_LABELS,
  NEED_LABELS,
  SKIN_TYPE_LABELS,
  TEXTURE_LABELS,
  formatRupiah,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch("/api/products", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { products?: Product[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Gagal memuat produk.");
        return data.products ?? [];
      })
      .then((list) => {
        if (!active) return;
        const found = list.find((item) => String(item.id) === id) ?? null;
        if (!found) {
          setError("Produk tidak ditemukan atau sudah tidak aktif.");
        } else {
          setProduct(found);
        }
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
  }, [id]);

  if (loading) {
    return (
      <div className="page-wrap py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="skeleton aspect-square w-full" />
          <div>
            <div className="skeleton h-4 w-24" />
            <div className="skeleton mt-3 h-9 w-3/4" />
            <div className="skeleton mt-4 h-5 w-32" />
            <div className="skeleton mt-4 h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-md">
          <Alert type="error">
            {error ?? "Produk tidak ditemukan."}{" "}
            <Link href="/" className="font-semibold underline">
              Kembali ke katalog
            </Link>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-8">
      <Link href="/#katalog" className="inline-flex items-center gap-1.5 py-0.5 text-sm text-ink-soft hover:text-rose-dark">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke katalog
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="card overflow-hidden bg-white">
          <div className="relative aspect-square w-full">
            {product.image_url ? (
              <Image
                src={product.image_url}
                unoptimized
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                priority
                className="object-contain p-6 sm:p-8"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-rose/60">
                <ImageIcon className="h-16 w-16" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-rose">{CATEGORY_LABELS[product.category]}</span>
            <span className="chip chip-lavender">{product.brand}</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-2 font-display text-2xl font-bold text-rose-dark">
            {formatRupiah(product.price)}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">{product.description}</p>

          {product.benefits.length > 0 && (
            <section className="mt-6">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-ink">
                Manfaat
              </h2>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {product.benefits.map((benefit) => (
                  <li key={benefit} className="flex gap-2 text-sm leading-snug text-ink">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-rose" aria-hidden="true" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-ink">
              Cocok untuk kulit
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.skin_types.map((skin) => (
                <span key={skin} className="chip chip-lavender">
                  {SKIN_TYPE_LABELS[skin]}
                </span>
              ))}
            </div>
          </section>

          <section className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-ink">
                Kandungan utama
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.ingredients.length > 0 ? (
                  product.ingredients.map((ingredient) => (
                    <span key={ingredient} className="chip">
                      <Leaf className="h-3 w-3 text-rose" aria-hidden="true" />
                      {ingredient}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-ink-soft">Belum dicantumkan.</span>
                )}
              </div>
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-ink">
                Detail produk
              </h2>
              <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                <li>Tekstur: {TEXTURE_LABELS[product.texture]}</li>
                <li>{product.fragrance_free ? "Bebas parfum" : "Mengandung parfum"}</li>
                <li>{product.alcohol_free ? "Bebas alkohol" : "Mengandung alkohol"}</li>
              </ul>
            </div>
          </section>

          {(product.concerns.length > 0 || product.needs.length > 0) && (
            <section className="mt-5 rounded-xl bg-white p-4 ring-1 ring-line">
              {product.concerns.length > 0 && (
                <p className="text-sm text-ink-soft">
                  <span className="font-semibold text-ink">Membantu untuk: </span>
                  {product.concerns.map((concern) => CONCERN_LABELS[concern]).join(", ")}
                </p>
              )}
              {product.needs.length > 0 && (
                <p className="mt-1 text-sm text-ink-soft">
                  <span className="font-semibold text-ink">Kebutuhan: </span>
                  {product.needs.map((need) => NEED_LABELS[need]).join(", ")}
                </p>
              )}
            </section>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/kuesioner" className="btn btn-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Cek kecocokan lewat kuesioner
            </Link>
            <Link href="/#katalog" className="btn btn-outline">
              Lihat produk lain
            </Link>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-soft">
            Informasi produk bersifat panduan. Hentikan pemakaian bila terjadi iritasi dan
            konsultasikan ke tenaga profesional bila perlu.
          </p>
        </div>
      </div>
    </div>
  );
}
