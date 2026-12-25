"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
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
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="border border-ink/15 bg-white p-3">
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

  const profileCells = [
    {
      label: "Jenis kulit",
      value: profile.skin_type ? labelForValue(questions, profile.skin_type) : "—",
    },
    {
      label: "Kebutuhan",
      value: profile.need ? labelForValue(questions, profile.need) : "—",
    },
    {
      label: "Sensitivitas",
      value: profile.sensitivity ? SENSITIVITY_LABELS[profile.sensitivity] : "—",
    },
    {
      label: "Tekstur favorit",
      value:
        profile.texture_pref && profile.texture_pref !== "any"
          ? labelForValue(questions, profile.texture_pref)
          : "Bebas",
    },
  ];

  return (
    <div className="page-wrap py-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href={isOwner ? "/riwayat" : "/admin"}
          className="link-editorial text-xs uppercase tracking-[0.12em] text-ink-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {isOwner ? "Kembali ke riwayat" : "Kembali ke dashboard"}
        </Link>

        <div className="mt-5 flex flex-col gap-5 border-b border-ink/25 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="kicker">Hasil rekomendasi</span>
            <h1 className="mt-2 font-display text-[2.1rem] leading-[0.98] sm:text-[2.8rem]">
              Rekomendasi <span className="display-italic text-persimmon">untukmu</span>.
            </h1>
            <p className="mt-2 text-xs uppercase tracking-[0.1em] text-ink-soft">
              Kuesioner #{assessment.id} · {formatTanggal(assessment.created_at)}
            </p>
          </div>
          {isOwner && (
            <Link href="/kuesioner?mulai=1" className="btn btn-outline btn-sm shrink-0">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Ulangi kuesioner
            </Link>
          )}
        </div>

        {/* Ringkasan profil */}
        <section className="mt-5 border border-ink/20 bg-white" aria-label="Ringkasan profil kulit">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/15 px-4 py-2.5">
            <h2 className="kicker">Ringkasan kulitmu</h2>
            <span className="text-[10px] uppercase tracking-[0.1em] text-ink-soft">
              Dari jawaban kuesioner
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-ink/10 sm:grid-cols-4">
            {profileCells.map((cell) => (
              <div key={cell.label} className="bg-white px-4 py-3">
                <dt className="kicker !text-[0.5rem] !text-ink-soft">{cell.label}</dt>
                <dd className="mt-1 font-display text-base leading-snug text-ink">{cell.value}</dd>
              </div>
            ))}
          </dl>

          <div className="border-t border-ink/15 px-4 py-3">
            <p className="kicker !text-[0.5rem] !text-ink-soft">Permasalahan utama</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {profile.concerns.length > 0 ? (
                profile.concerns.map((concern) => (
                  <span
                    key={concern}
                    className="border border-ink/20 bg-paper px-2 py-0.5 text-[11px] font-medium text-ink"
                  >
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

        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-ink/25 pb-3">
            <div>
              <span className="kicker">Pilihan untukmu</span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl">
                {items.length > 0 ? `${items.length} produk` : "Rekomendasi"}
                <span className="display-italic text-persimmon">.</span>
              </h2>
            </div>
            {items.length > 0 && (
              <span className="text-[10px] uppercase tracking-[0.1em] text-ink-soft">
                Urut dari paling cocok
              </span>
            )}
          </div>

          {items.length === 0 ? (
            <div className="mt-4">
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
            <div className="result-grid mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => (
                <RecommendationCard key={item.product.id} item={item} rank={index + 1} />
              ))}
            </div>
          )}
        </section>

        <RoutineGuide routine={routine} />

        <div className="mt-7 border-l-2 border-persimmon bg-paper px-4 py-3 text-xs leading-relaxed text-ink-soft">
          <strong className="text-ink">Catatan:</strong> rekomendasi ini adalah panduan berdasarkan
          jawaban kuesioner dan data produk, bukan diagnosis medis. Hentikan pemakaian produk bila
          kulit terasa perih, gatal, atau memerah.
        </div>

        {isOwner && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-4">
            <p className="text-xs text-ink-soft">
              Simpan hasil ini di riwayat, atau bandingkan dengan hasil lain.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/riwayat" className="btn btn-outline btn-sm">
                Buka riwayat
              </Link>
              <Link href="/kuesioner" className="btn btn-primary btn-sm">
                Coba lagi
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
