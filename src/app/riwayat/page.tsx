"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import { formatTanggal } from "@/lib/labels";
import { quizLabel } from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type { AssessmentSummary, User } from "@/lib/types";

const MODE_LABELS: Record<AssessmentSummary["result_mode"], string> = {
  cosine: "Skor kemiripan",
  popular_fallback: "Produk populer (fallback)",
  no_candidate: "Tidak ada kandidat",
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
      .then((user) => {
        if (active && user?.role === "admin") setIsAdmin(true);
      })
      .catch(() => null);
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
            <span className="eyebrow">Riwayat</span>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Riwayat kuesioner Anda
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Semua hasil rekomendasi yang pernah Anda buat, terbaru di atas.
            </p>
          </div>
          {!isAdmin && (
            <Link href="/quiz" className="btn btn-gold btn-sm">
              Kuesioner baru
            </Link>
          )}
        </div>

        {isAdmin && (
          <Alert type="info" className="mt-4">
            Akun admin tidak mengisi kuesioner. Anda bisa mengubah teks pertanyaannya di{" "}
            <Link href="/admin/kuesioner" className="font-semibold underline">
              Kelola kuesioner
            </Link>
            .
          </Alert>
        )}

        <div className="mt-6">
          {loading && (
            <div className="space-y-3" aria-label="Memuat riwayat">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="card p-5">
                  <div className="skeleton h-4 w-32" />
                  <div className="skeleton mt-2 h-6 w-2/3" />
                  <div className="skeleton mt-3 h-4 w-1/2" />
                </div>
              ))}
            </div>
          )}

          {!loading && needLogin && (
            <Alert type="warning">
              Anda belum masuk.{" "}
              <Link href="/login" className="font-semibold underline">
                Masuk
              </Link>{" "}
              untuk melihat riwayat kuesioner Anda.
            </Alert>
          )}

          {!loading && error && <Alert type="error">{error}</Alert>}

          {!loading && !needLogin && !error && items.length === 0 && (
            <EmptyState
              icon="🗂️"
              title="Belum ada riwayat kuesioner"
              description="Isi kuesioner pertama Anda untuk mendapatkan rekomendasi produk yang dipersonalisasi."
              action={
                isAdmin ? undefined : (
                  <Link href="/quiz" className="btn btn-gold">
                    Mulai kuesioner
                  </Link>
                )
              }
            />
          )}

          {!loading && !needLogin && !error && items.length > 0 && (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/hasil/${item.id}`}
                    className="card card-lift block p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="chip chip-gold">
                            Kulit {quizLabel(questions, "skin_type", item.skin_type)}
                          </span>
                          {item.concerns.slice(0, 3).map((concern) => (
                            <span key={concern} className="chip chip-rose">
                              {quizLabel(questions, "concerns", concern)}
                            </span>
                          ))}
                        </div>
                        <p className="mt-2.5 font-display text-lg font-semibold">
                          {item.top_product_name ? (
                            <>
                              {item.top_product_name}{" "}
                              <span className="text-sm font-normal text-stone-500">
                                · {item.top_product_brand}
                              </span>
                            </>
                          ) : (
                            <span className="text-stone-500">Tidak ada rekomendasi</span>
                          )}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                          {formatTanggal(item.created_at)} · {MODE_LABELS[item.result_mode]} ·{" "}
                          {item.item_count} produk
                          {item.rating_count > 0 && ` · ${item.rating_count} dinilai`}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-gold-dark">Lihat hasil →</span>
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
