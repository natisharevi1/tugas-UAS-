"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ClipboardList,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import { SKIN_TYPE_LABELS, formatTanggal, type SkinType } from "@/lib/labels";

type DashboardData = {
  totals: {
    products: number;
    active_products: number;
    users: number;
    assessments: number;
    recommendations: number;
  };
  activity: { date: string; count: number }[];
  topProducts: { id: number; name: string; image_url: string; recommended_count: number }[];
  recent: {
    id: number;
    user_name: string;
    skin_type: string | null;
    created_at: string;
    item_count: number;
  }[];
};

function dayLabel(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}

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

  if (forbidden) {
    return (
      <div className="mx-auto max-w-md py-14">
        <Alert type="warning">
          Halaman ini hanya untuk admin.{" "}
          <Link href="/login" className="font-semibold underline">
            Masuk sebagai admin
          </Link>{" "}
          atau kembali ke{" "}
          <Link href="/" className="font-semibold underline">
            situs
          </Link>
          .
        </Alert>
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-64" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card p-5">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton mt-3 h-8 w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md py-14">
        <Alert type="error">
          {error ?? "Dashboard tidak dapat dimuat."}{" "}
          <button type="button" onClick={reload} className="font-semibold underline">
            Coba lagi
          </button>
        </Alert>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Produk",
      value: data.totals.products,
      note: `${data.totals.active_products} aktif`,
      icon: Package,
      tone: "bg-pink-soft text-rose-dark",
    },
    {
      label: "Total Pengguna",
      value: data.totals.users,
      note: "termasuk admin",
      icon: Users,
      tone: "bg-lavender-soft text-[#5b4a86]",
    },
    {
      label: "Total Kuesioner",
      value: data.totals.assessments,
      note: "semua riwayat",
      icon: ClipboardList,
      tone: "bg-[#e8f4ee] text-[#2f6b4f]",
    },
    {
      label: "Total Rekomendasi",
      value: data.totals.recommendations,
      note: "produk tersimpan",
      icon: Sparkles,
      tone: "bg-[#fdf2e2] text-[#8a5a1c]",
    },
  ];

  const maxActivity = Math.max(1, ...data.activity.map((row) => row.count));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Ringkasan SkinMatch
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Angka di bawah dihitung langsung dari database.
          </p>
        </div>
        <button type="button" onClick={reload} className="btn btn-outline btn-sm">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Muat ulang
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  {stat.label}
                </p>
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.tone}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold leading-none">{stat.value}</p>
              <p className="mt-1.5 text-xs text-ink-soft">{stat.note}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        {/* Grafik aktivitas */}
        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold">Aktivitas kuesioner</h2>
              <p className="text-xs text-ink-soft">7 hari terakhir</p>
            </div>
            <span className="chip chip-rose">
              <Activity className="h-3 w-3" aria-hidden="true" />
              {data.activity.reduce((sum, row) => sum + row.count, 0)} total
            </span>
          </div>

          <div className="mt-5 flex h-40 items-end gap-2">
            {data.activity.map((row) => (
              <div key={row.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-xs font-semibold text-ink-soft">{row.count}</span>
                <div
                  className="w-full rounded-t-lg bg-rose/85 transition-all"
                  style={{ height: `${Math.max(4, (row.count / maxActivity) * 100)}%` }}
                  title={`${row.count} kuesioner pada ${dayLabel(row.date)}`}
                />
                <span className="text-[10px] text-ink-soft">{dayLabel(row.date)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Produk sering direkomendasikan */}
        <section className="card p-5">
          <h2 className="font-display text-lg font-bold">Sering direkomendasikan</h2>
          <p className="text-xs text-ink-soft">Top 5 produk berdasarkan hasil kuesioner</p>
          {data.topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">Belum ada rekomendasi tersimpan.</p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {data.topProducts.map((product, index) => (
                <li key={product.id} className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink text-[11px] font-bold text-rose-dark">
                    {index + 1}
                  </span>
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white">
                    {product.image_url && (
                      <Image
                        src={product.image_url}
                        unoptimized
                        alt=""
                        fill
                        sizes="36px"
                        className="object-contain p-0.5"
                      />
                    )}
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm font-medium">{product.name}</p>
                  <span className="shrink-0 text-sm font-semibold text-rose-dark">
                    {product.recommended_count}×
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Aktivitas terbaru */}
      <section className="card mt-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Aktivitas terbaru</h2>
            <p className="text-xs text-ink-soft">Kuesioner yang baru diisi pengguna</p>
          </div>
          <Link href="/admin/katalog" className="btn btn-ghost btn-sm">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Katalog
          </Link>
        </div>

        {data.recent.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="Belum ada aktivitas"
              description="Aktivitas akan muncul setelah pengguna mengisi kuesioner."
            />
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {data.recent.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {row.user_name}{" "}
                    <span className="font-normal text-ink-soft">mengisi kuesioner</span>
                  </p>
                  <p className="text-xs text-ink-soft">
                    {formatTanggal(row.created_at)} ·{" "}
                    {row.skin_type
                      ? `Kulit ${SKIN_TYPE_LABELS[row.skin_type as SkinType] ?? row.skin_type}`
                      : "Tanpa jenis kulit"}{" "}
                    · {row.item_count} rekomendasi
                  </p>
                </div>
                <Link href={`/hasil/${row.id}`} className="btn btn-outline btn-sm">
                  Lihat hasil
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
