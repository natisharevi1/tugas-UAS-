"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import RecommendationCard from "@/components/RecommendationCard";
import RoutineGuide from "@/components/RoutineGuide";
import { SENSITIVITY_LABELS, formatTanggal } from "@/lib/labels";
import { labelForValue } from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type { AssessmentDetail, AssessmentItem, RoutinePlan } from "@/lib/types";

type DetailResponse = {
  assessment: AssessmentDetail;
  items: AssessmentItem[];
  routine: RoutinePlan;
  isOwner: boolean;
};

export default function HasilPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const questions = useQuizQuestions();
  const [data, setData] = useState<DetailResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/assessments/${id}`, { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as Partial<DetailResponse> & {
          error?: string;
        };
        if (!res.ok || !body.assessment || !body.items) {
          throw new Error(body.error ?? "Gagal memuat hasil rekomendasi.");
        }
        return body as DetailResponse;
      })
      .then((body) => {
        if (!active) return;
        setData(body);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat hasil rekomendasi.");
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <div className="page-wrap py-10">
        <div className="mx-auto max-w-5xl">
          <div className="skeleton h-8 w-56" />
          <div className="skeleton mt-4 h-28 w-full" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card p-4">
                <div className="skeleton aspect-[4/3] w-full" />
                <div className="skeleton mt-3 h-5 w-3/4" />
                <div className="skeleton mt-2 h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === "error" || !data) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-md">
          <Alert type="error">
            {error ?? "Hasil tidak ditemukan."}{" "}
            <Link href="/login" className="font-semibold underline">
              Masuk
            </Link>{" "}
            atau{" "}
            <Link href="/" className="font-semibold underline">
              kembali ke katalog
            </Link>
            .
          </Alert>
        </div>
      </div>
    );
  }

  const { assessment, items, routine, isOwner } = data;
  const profile = assessment.profile;

  return (
    <div className="page-wrap py-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href={isOwner ? "/riwayat" : "/admin"}
          className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-rose-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isOwner ? "Kembali ke riwayat" : "Kembali ke dashboard"}
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Hasil rekomendasi
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Rekomendasi untukmu
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Kuesioner #{assessment.id} · {formatTanggal(assessment.created_at)}
            </p>
          </div>
          {isOwner && (
            <Link href="/kuesioner" className="btn btn-outline btn-sm">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Ulangi kuesioner
            </Link>
          )}
        </div>

        {/* Ringkasan profil */}
        <section className="card mt-5 p-5" aria-label="Ringkasan profil kulit">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-ink">
            Ringkasan kulitmu
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {profile.skin_type && (
              <span className="chip chip-rose">
                Kulit {labelForValue(questions, profile.skin_type)}
              </span>
            )}
            {profile.texture_pref && profile.texture_pref !== "any" && (
              <span className="chip chip-lavender">
                Tekstur {labelForValue(questions, profile.texture_pref)}
              </span>
            )}
            {profile.need && <span className="chip">Kebutuhan: {labelForValue(questions, profile.need)}</span>}
            {profile.sensitivity && (
              <span className="chip chip-lavender">
                Sensitivitas {SENSITIVITY_LABELS[profile.sensitivity]}
              </span>
            )}
          </div>

          <div className="mt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Permasalahan utama
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {profile.concerns.length > 0 ? (
                profile.concerns.map((concern) => (
                  <span key={concern} className="chip chip-rose">
                    {labelForValue(questions, concern)}
                  </span>
                ))
              ) : (
                <span className="text-sm text-ink-soft">Tidak ada keluhan khusus.</span>
              )}
            </div>
          </div>
        </section>

        {!isOwner && (
          <Alert type="info" className="mt-4">
            Kamu melihat hasil ini sebagai admin. Halaman ini hanya menampilkan ringkasan dan
            rekomendasi.
          </Alert>
        )}

        {assessment.result_mode === "rule_match" && (
          <Alert type="info" className="mt-4">
            Produk diurutkan berdasarkan kecocokan dengan jawabanmu: jenis kulit, keluhan,
            kebutuhan, sensitivitas, dan preferensi tekstur, serta aturan dari admin.
          </Alert>
        )}
        {assessment.result_mode === "popular_fallback" && (
          <Alert type="warning" className="mt-4">
            Belum ada produk yang sangat spesifik untuk jawabanmu. Berikut produk Emina yang paling
            banyak dipilih pengguna.
          </Alert>
        )}
        {assessment.result_mode === "no_candidate" && (
          <Alert type="warning" className="mt-4">
            Belum ada produk aktif di katalog. Silakan coba lagi nanti.
          </Alert>
        )}

        <section className="mt-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold">
              {items.length > 0 ? `${items.length} produk untukmu` : "Rekomendasi"}
            </h2>
            {items.length > 0 && (
              <span className="text-xs text-ink-soft">Urut dari paling cocok</span>
            )}
          </div>

          {items.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title="Belum ada rekomendasi"
                description="Tidak ada produk aktif yang bisa ditampilkan. Coba isi ulang kuesioner nanti."
                action={
                  isOwner ? (
                    <Link href="/kuesioner" className="btn btn-primary">
                      Ulangi kuesioner
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => (
                <div key={item.product.id} className="relative">
                  <span className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-white shadow-sm">
                    {index + 1}
                  </span>
                  <RecommendationCard item={item} rank={index + 1} />
                </div>
              ))}
            </div>
          )}
        </section>

        <RoutineGuide routine={routine} />

        <div className="mt-6 rounded-xl bg-pink-soft p-4 text-xs leading-relaxed text-ink-soft">
          <strong className="text-ink">Catatan:</strong> rekomendasi ini adalah panduan berdasarkan
          jawaban kuesioner dan data produk, bukan diagnosis medis. Hentikan pemakaian produk bila
          kulit terasa perih, gatal, atau memerah.
        </div>
      </div>
    </div>
  );
}
