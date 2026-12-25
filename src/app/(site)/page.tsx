"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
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

const STEPS = [
  {
    number: "01",
    tone: "tone-pink",
    title: "Jawab 5 pertanyaan",
    body: "Jenis kulit, keluhan, kebutuhan, sensitivitas, dan tekstur favoritmu.",
  },
  {
    number: "02",
    tone: "tone-butter-soft",
    title: "Lihat 3 produk",
    body: "Diurutkan dari yang paling cocok, lengkap dengan persentase kecocokan.",
  },
  {
    number: "03",
    tone: "tone-lavender",
    title: "Baca alasan & rutinitas",
    body: "Tahu kenapa produk dipilih, lalu ikuti urutan pagi dan malam.",
  },
];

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
  const isFiltered = category !== "semua" || skin !== "semua" || query.trim() !== "";

  return (
    <>
      {/* Hero */}
      <section className="hero-paper border-b border-ink/15">
        <div className="page-wrap grid items-center gap-10 py-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10 lg:py-14">
          <div className="rise-in">
            <div className="flex items-center gap-3">
              <span className="kicker">Emina × SkinMatch</span>
              <span className="h-px w-10 bg-ink/30" aria-hidden="true" />
              <span className="kicker !text-ink-soft">Edisi Kenali Kulit</span>
            </div>

            <h1 className="mt-5 font-display text-[2.5rem] leading-[0.95] sm:text-[3.3rem] lg:text-[3.9rem]">
              Kenali kulitmu.
              <br />
              <span className="display-italic text-persimmon">Temukan</span> yang pas.
            </h1>

            <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-ink-soft">
              Jawab lima pertanyaan singkat, lalu lihat tiga produk Emina yang paling sesuai dengan
              jenis kulit, keluhan, dan kebutuhanmu. Ada alasannya, bukan sekadar daftar.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/kuesioner" className="btn btn-primary">
                Mulai kuesioner
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#katalog" className="btn btn-outline">
                Lihat katalog
              </a>
            </div>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-ink/25 pt-4">
              <div>
                <dt className="kicker !text-[0.56rem] !text-ink-soft">Pertanyaan</dt>
                <dd className="stat-number mt-1">5</dd>
              </div>
              <div>
                <dt className="kicker !text-[0.56rem] !text-ink-soft">Produk Emina</dt>
                <dd className="stat-number mt-1">
                  {loading ? "—" : products.length || "—"}
                </dd>
              </div>
              <div>
                <dt className="kicker !text-[0.56rem] !text-ink-soft">Rekomendasi</dt>
                <dd className="stat-number mt-1">3</dd>
              </div>
            </dl>

            <p className="mt-4 text-[11px] leading-relaxed text-ink-soft">
              Gratis dengan akun · hasil berupa panduan, bukan diagnosis medis
            </p>
          </div>

          {/* Kolase produk */}
          <div className="rise-in delay-1 relative mx-auto w-full max-w-[19rem] sm:max-w-sm">
            <div className="border border-ink/25 bg-pink p-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-white">
                {featured[0]?.image_url ? (
                  <Image
                    src={featured[0].image_url}
                    unoptimized
                    alt={featured[0].name}
                    fill
                    sizes="(max-width: 640px) 80vw, 380px"
                    className="object-contain p-6"
                    priority
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-ink-soft">
                    Memuat produk…
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-ink/25 pt-2.5">
                <p className="line-clamp-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
                  {featured[0]?.name ?? "Emina"}
                </p>
                <span className="kicker shrink-0 whitespace-nowrap !text-[0.55rem] !text-ink-soft">Pilihan #1</span>
              </div>
            </div>

            <div className="sticker absolute -left-4 top-6 hidden sm:inline-flex">
              5 pertanyaan
              <span aria-hidden="true">·</span>3 produk
            </div>

            <div className="absolute bottom-16 -right-3 hidden w-40 border border-ink/25 bg-white p-3 shadow-[5px_5px_0_#342c35] sm:block">
              <p className="kicker !text-[0.52rem] !text-ink-soft">Kecocokan</p>
              <p className="mt-0.5 font-display text-3xl leading-none">100%</p>
              <p className="mt-1 text-[10px] leading-snug text-ink-soft">
                dihitung dari jawabanmu, bisa diperiksa
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Strip klaim */}
      <div className="marquee-strip">
        <div className="page-wrap flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em]">
          <span>Jenis kulit</span>
          <span className="opacity-40">·</span>
          <span>Keluhan</span>
          <span className="opacity-40">·</span>
          <span>Kebutuhan</span>
          <span className="opacity-40">·</span>
          <span>Sensitivitas</span>
          <span className="opacity-40">·</span>
          <span>Tekstur</span>
          <span className="opacity-40">·</span>
          <span>Rutinitas pagi &amp; malam</span>
        </div>
      </div>

      {/* Cara kerja */}
      <section className="page-wrap py-10" aria-labelledby="cara-kerja-title">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/25 pb-3">
          <h2 id="cara-kerja-title" className="font-display text-2xl sm:text-3xl">
            Cara kerjanya
          </h2>
          <span className="kicker !text-ink-soft">Tiga langkah</span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className={`flex h-full flex-col border border-ink/15 p-5 ${step.tone}`}
            >
              <span className="font-display text-4xl leading-none text-ink/35">{step.number}</span>
              <h3 className="mt-3 font-display text-lg">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Katalog */}
      <section id="katalog" className="page-wrap scroll-mt-20 pb-12">
        <div className="flex flex-col gap-4 border-b border-ink/25 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="kicker">Katalog</span>
            <h2 className="mt-1.5 font-display text-3xl leading-tight sm:text-4xl">
              Semua produk Emina
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-ink-soft">
              Packshot dan harga dari katalog resmi Emina. Atribut kecocokan adalah data kurasi
              untuk demo.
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
              placeholder="Cari produk Emina…"
              className="field-input !rounded-none !border-ink/30 pl-9"
            />
          </label>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="kicker !text-[0.56rem] !text-ink-soft">
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              Kategori
            </span>
            <div className="flex flex-wrap gap-x-4 gap-y-1" role="group" aria-label="Filter kategori">
              <button
                type="button"
                aria-pressed={category === "semua"}
                onClick={() => setCategory("semua")}
                className="filter-tab"
              >
                Semua
              </button>
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className="filter-tab"
                >
                  {CATEGORY_LABELS[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="kicker !text-[0.56rem] !text-ink-soft">Jenis kulit</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter jenis kulit">
              <button
                type="button"
                aria-pressed={skin === "semua"}
                onClick={() => setSkin("semua")}
                className="chip !px-2.5 !py-1 aria-pressed:bg-ink aria-pressed:text-white"
              >
                Semua
              </button>
              {SKIN_TYPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={skin === item}
                  onClick={() => setSkin(item)}
                  className="chip !px-2.5 !py-1 aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {SKIN_TYPE_LABELS[item]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6">
          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Memuat produk">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="border border-ink/15 bg-white p-3">
                  <div className="skeleton aspect-[4/5] w-full" />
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
              action={
                isFiltered ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setQuery("");
                      setCategory("semua");
                      setSkin("semua");
                    }}
                  >
                    Reset filter
                  </button>
                ) : undefined
              }
            />
          )}

          {!loading && !error && visible.length > 0 && (
            <>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-ink-soft">
                  <strong className="font-display text-lg text-ink">{visible.length}</strong> produk
                  ditampilkan
                </p>
                {isFiltered && (
                  <button
                    type="button"
                    className="link-editorial text-xs text-ink-soft"
                    onClick={() => {
                      setQuery("");
                      setCategory("semua");
                      setSkin("semua");
                    }}
                  >
                    Reset semua filter
                  </button>
                )}
              </div>
              <div className="product-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Ajakan kuesioner */}
      <section className="border-y border-ink/20 bg-lavender">
        <div className="page-wrap flex flex-col gap-5 py-9 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="kicker !text-[0.58rem] !text-ink/70">Masih ragu?</span>
            <h2 className="mt-1.5 max-w-xl font-display text-3xl leading-[1.05] sm:text-4xl">
              Biarkan jawabanmu yang <span className="display-italic">memilih</span>.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink/75">
              Lima pertanyaan, tiga produk, satu rutinitas yang jelas. Hasilnya bisa disimpan dan
              dibandingkan kapan saja.
            </p>
          </div>
          <Link href="/kuesioner" className="btn btn-primary shrink-0">
            Mulai kuesioner
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
