"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import { SKIN_TYPE_LABELS, type SkinType } from "@/lib/labels";

type DashboardData = {
  totalUsers: number;
  totalAssessments: number;
  totalFeedback: number;
  avgRating: number | null;
  topProducts: { id: number; name: string; brand: string; recommended_count: number }[];
  ratings: { id: number; name: string; brand: string; avg_rating: number; feedback_count: number }[];
  skinTypes: { skin_type: string; count: number }[];
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as Partial<DashboardData> & {
          error?: string;
        };
        if (res.status === 401 || res.status === 403) {
          if (active) setForbidden(true);
          return null;
        }
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat dashboard.");
        return body as DashboardData;
      })
      .then((body) => {
        if (body && active) setData(body);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function reload() {
    setLoading(true);
    setError(null);
    setForbidden(false);
    setReloadKey((key) => key + 1);
  }

  if (loading) {
    return (
      <div className="page-wrap py-10">
        <div className="skeleton h-8 w-64" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card p-5">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton mt-3 h-9 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-md">
          <Alert type="warning">
            Halaman ini hanya untuk admin.{" "}
            <Link href="/login" className="font-semibold underline">
              Masuk sebagai admin
            </Link>{" "}
            atau kembali ke{" "}
            <Link href="/" className="font-semibold underline">
              beranda
            </Link>
            .
          </Alert>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-md">
          <Alert type="error">
            {error ?? "Dashboard tidak dapat dimuat."}{" "}
            <button type="button" onClick={reload} className="font-semibold underline">
              Coba lagi
            </button>
          </Alert>
        </div>
      </div>
    );
  }

  const maxSkinCount = Math.max(1, ...data.skinTypes.map((s) => s.count));
  const totalAssessmentsForSkin = data.skinTypes.reduce((sum, s) => sum + s.count, 0);

  const stats = [
    { label: "Total pengguna", value: String(data.totalUsers), emoji: "👤" },
    { label: "Total kuesioner", value: String(data.totalAssessments), emoji: "📝" },
    { label: "Total rating masuk", value: String(data.totalFeedback), emoji: "⭐" },
    {
      label: "Rata-rata rating",
      value: data.avgRating === null ? "—" : `${data.avgRating.toFixed(2)} / 5`,
      emoji: "📊",
    },
  ];

  return (
    <div className="page-wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Admin
          </span>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            Dashboard SkinMatch
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Ringkasan aktivitas sistem berdasarkan data nyata di database.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/produk" className="btn btn-gold btn-sm">
            Kelola produk
          </Link>
          <Link href="/admin/kuesioner" className="btn btn-outline btn-sm">
            Kelola kuesioner
          </Link>
          <button type="button" onClick={reload} className="btn btn-outline btn-sm">
            Muat ulang
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card card-lift p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {stat.label}
              </p>
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#f8efe1] to-[#f0e2cd] text-lg ring-1 ring-[#ecdfcc]"
                aria-hidden="true"
              >
                {stat.emoji}
              </span>
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Produk terpopuler */}
        <section className="card p-5">
          <h2 className="font-display text-xl font-semibold">Produk paling sering direkomendasikan</h2>
          <p className="mt-1 text-xs text-stone-500">Berdasarkan jumlah kemunculan di hasil kuesioner.</p>
          {data.topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-stone-600">Belum ada kuesioner yang menghasilkan rekomendasi.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {data.topProducts.map((product, index) => {
                const max = data.topProducts[0]?.recommended_count || 1;
                return (
                  <li key={product.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate font-medium">
                        <span className="mr-1.5 text-stone-400">{index + 1}.</span>
                        {product.name}{" "}
                        <span className="text-xs font-normal text-stone-500">· {product.brand}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-gold-dark">
                        {product.recommended_count}×
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#efe4d7]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#d9b479] to-[#a97736]"
                        style={{ width: `${Math.max(6, (product.recommended_count / max) * 100)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Rating produk */}
        <section className="card p-5">
          <h2 className="font-display text-xl font-semibold">Rating pengguna per produk</h2>
          <p className="mt-1 text-xs text-stone-500">Skala 1–5 bintang dari feedback pengguna.</p>
          {data.ratings.length === 0 ? (
            <p className="mt-4 text-sm text-stone-600">
              Belum ada rating. Rating muncul setelah pengguna menilai rekomendasi di halaman hasil.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#f0e6da]">
              {data.ratings.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{row.name}</p>
                    <p className="text-xs text-stone-500">{row.brand}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-gold-dark" aria-hidden="true">
                      ★
                    </span>
                    <span className="font-semibold">{row.avg_rating.toFixed(2)}</span>
                    <span className="text-xs text-stone-500">({row.feedback_count})</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Sebaran jenis kulit */}
      <section className="card mt-4 p-5">
        <h2 className="font-display text-xl font-semibold">Sebaran jenis kulit pengguna kuesioner</h2>
        {data.skinTypes.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon="📈"
              title="Belum ada data kuesioner"
              description="Statistik akan muncul setelah pengguna mengisi kuesioner."
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {data.skinTypes.map((row) => {
              const label = SKIN_TYPE_LABELS[row.skin_type as SkinType] ?? row.skin_type;
              const percent = Math.round((row.count / (totalAssessmentsForSkin || 1)) * 100);
              return (
                <li key={row.skin_type} className="flex items-center gap-3 text-sm">
                  <span className="w-24 shrink-0 font-medium">{label}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#efe4d7]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9fbaa5] to-[#5d7d66]"
                      style={{ width: `${Math.max(4, (row.count / maxSkinCount) * 100)}%` }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-xs text-stone-500">
                    {row.count} ({percent}%)
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
