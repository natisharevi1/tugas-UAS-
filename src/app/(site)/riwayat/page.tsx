"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ClipboardList, ImageIcon, Sparkles } from "lucide-react";
import Alert from "@/components/Alert";
import ComparePanel from "@/components/ComparePanel";
import EmptyState from "@/components/EmptyState";
import { SENSITIVITY_LABELS, formatTanggal } from "@/lib/labels";
import { labelForValue } from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type { AssessmentSummary, User } from "@/lib/types";

const MODE_LABELS: Record<AssessmentSummary["result_mode"], string> = {
  rule_match: "Sesuai profil",
  popular_fallback: "Pilihan populer",
  no_candidate: "Belum ada produk",
};

export default function RiwayatPage() {
  const questions = useQuizQuestions();
  const [items, setItems] = useState<AssessmentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as { user: User }).user : null))
      .catch(() => null)
      .then((user) => {
        if (active && user?.role === "admin") setIsAdmin(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/assessments", { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as {
          assessments?: AssessmentSummary[];
          error?: string;
        };
        if (res.status === 401) {
          if (active) setNeedLogin(true);
          return [];
        }
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat riwayat.");
        return body.assessments ?? [];
      })
      .then((list) => {
        if (active) setItems(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat riwayat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-wrap py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              Riwayat
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Hasil kuesionermu
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Semua rekomendasi yang pernah dibuat, terbaru di atas.
            </p>
          </div>
          {!isAdmin && (
            <Link href="/kuesioner?mulai=1" className="btn btn-primary btn-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Kuesioner baru
            </Link>
          )}
        </div>

        {isAdmin && (
          <Alert type="info" className="mt-4">
            Akun admin tidak mengisi kuesioner. Kamu bisa mengelola pertanyaannya di{" "}
            <Link href="/admin/kuesioner" className="font-semibold underline">
              Kelola Kuesioner
            </Link>
            .
          </Alert>
        )}

        {!loading && !needLogin && !error && <ComparePanel items={items} />}

        <div className="mt-6">
          {loading && (
            <div className="space-y-3" aria-label="Memuat riwayat">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="card p-5">
                  <div className="skeleton h-4 w-32" />
                  <div className="skeleton mt-2 h-5 w-2/3" />
                  <div className="skeleton mt-3 h-4 w-1/2" />
                </div>
              ))}
            </div>
          )}

          {!loading && needLogin && (
            <Alert type="warning">
              Kamu belum masuk.{" "}
              <Link href="/login" className="font-semibold underline">
                Masuk
              </Link>{" "}
              untuk melihat riwayat kuesioner.
            </Alert>
          )}

          {!loading && error && <Alert type="error">{error}</Alert>}

          {!loading && !needLogin && !error && items.length === 0 && (
            <EmptyState
              icon={<ClipboardList className="h-6 w-6" />}
              title="Yuk, kenali kebutuhan kulitmu"
              description="Kamu belum memiliki riwayat rekomendasi. Yuk, kenali kebutuhan kulitmu terlebih dahulu!"
              action={
                isAdmin ? undefined : (
                  <Link href="/kuesioner" className="btn btn-primary">
                    Mulai Kuesioner
                  </Link>
                )
              }
            />
          )}

          {!loading && !needLogin && !error && items.length > 0 && (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.id}>
                  <Link href={`/hasil/${item.id}`} className="card card-lift block p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatTanggal(item.created_at)}
                      </span>
                      <span className="chip !px-2 !py-0.5 text-[11px]">
                        {MODE_LABELS[item.result_mode]}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white">
                        {item.top_product_image ? (
                          <Image
                            src={item.top_product_image}
                            alt=""
                            fill
                            unoptimized
                            sizes="64px"
                            className="object-contain p-1.5"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-rose/50">
                            <ImageIcon className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1.5">
                          {item.profile.skin_type && (
                            <span className="chip chip-rose">
                              Kulit {labelForValue(questions, item.profile.skin_type)}
                            </span>
                          )}
                          {item.profile.sensitivity && (
                            <span className="chip chip-lavender">
                              Sensitivitas {SENSITIVITY_LABELS[item.profile.sensitivity]}
                            </span>
                          )}
                        </div>

                        <dl className="mt-2 space-y-1 text-xs">
                          <div className="flex gap-1.5">
                            <dt className="shrink-0 font-semibold text-ink-soft">Kebutuhan:</dt>
                            <dd className="text-ink">
                              {item.profile.need
                                ? labelForValue(questions, item.profile.need)
                                : "Belum diisi"}
                            </dd>
                          </div>
                          <div className="flex gap-1.5">
                            <dt className="shrink-0 font-semibold text-ink-soft">Permasalahan:</dt>
                            <dd className="text-ink">
                              {item.profile.concerns.length > 0
                                ? item.profile.concerns
                                    .map((concern) => labelForValue(questions, concern))
                                    .join(", ")
                                : "Tidak ada masalah khusus"}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                      <span className="min-w-0 truncate text-xs text-ink-soft">
                        {item.item_count} produk direkomendasikan
                        {item.top_product_name ? ` · ${item.top_product_name}` : ""}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-dark">
                        Lihat Hasil
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
