"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import EmptyState from "@/components/EmptyState";
import ProductCard from "@/components/ProductCard";
import { formatTanggal } from "@/lib/labels";
import { budgetKeyOf, quizLabel } from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type { AssessmentDetail, AssessmentItem } from "@/lib/types";

type DetailResponse = {
  assessment: AssessmentDetail;
  items: AssessmentItem[];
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
        <div className="mx-auto max-w-4xl">
          <div className="skeleton h-8 w-56" />
          <div className="skeleton mt-4 h-24 w-full" />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card p-4">
                <div className="skeleton h-28 w-full" />
                <div className="skeleton mt-4 h-5 w-3/4" />
                <div className="skeleton mt-2 h-4 w-1/2" />
                <div className="skeleton mt-3 h-24 w-full" />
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
              kembali ke beranda
            </Link>
            .
          </Alert>
        </div>
      </div>
    );
  }

  const { assessment, items, isOwner } = data;

  return (
    <div className="page-wrap py-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Hasil
              rekomendasi
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Rekomendasi untuk Anda
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              Kuesioner #{assessment.id} · {formatTanggal(assessment.created_at)}
            </p>
          </div>
          <div className="flex gap-2">
            {isOwner && (
              <>
                <Link href="/quiz" className="btn btn-outline btn-sm">
                  Isi ulang kuesioner
                </Link>
                <Link href="/riwayat" className="btn btn-ghost btn-sm">
                  Riwayat
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Ringkasan jawaban */}
        <section
          className="card relative mt-5 overflow-hidden border-[#eadbc6] bg-gradient-to-br from-white to-[#fdf7ef] p-5"
          aria-label="Ringkasan jawaban kuesioner"
        >
          <span
            className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#e9c98f] to-[#c97d86]"
            aria-hidden="true"
          />
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
            Profil kulit Anda
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="chip chip-gold">
              Kulit {quizLabel(questions, "skin_type", assessment.skin_type)}
            </span>
            <span className="chip">
              Sensitivitas{" "}
              {quizLabel(questions, "sensitivity", assessment.sensitivity).toLowerCase()}
            </span>
            <span className="chip">
              Budget{" "}
              {quizLabel(questions, "budget_max", budgetKeyOf(assessment.budget_max))}
            </span>
            <span className="chip">
              Tekstur {quizLabel(questions, "texture_pref", assessment.texture_pref).toLowerCase()}
            </span>
            {assessment.prefer_fragrance_free && <span className="chip chip-sage">Wajib bebas parfum</span>}
            {assessment.had_irritation && <span className="chip chip-rose">Pernah iritasi</span>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-stone-500">Keluhan:</span>
            {assessment.concerns.map((concern) => (
              <span key={concern} className="chip chip-rose">
                {quizLabel(questions, "concerns", concern)}
              </span>
            ))}
          </div>
        </section>

        {!isOwner && (
          <Alert type="info" className="mt-4">
            Anda melihat hasil ini sebagai admin. Rating hanya bisa diisi oleh pemilik kuesioner.
          </Alert>
        )}

        {/* Banner mode hasil */}
        {assessment.result_mode === "cosine" && (
          <Alert type="info" className="mt-4">
            <strong>Cara membaca hasil:</strong> produk diurutkan berdasarkan skor kemiripan
            (cosine similarity) antara jawaban Anda dan atribut produk. Skor lebih tinggi berarti
            lebih banyak kebutuhan Anda yang terpenuhi.
          </Alert>
        )}
        {assessment.result_mode === "popular_fallback" && (
          <Alert type="warning" className="mt-4">
            <strong>Mode produk populer:</strong> tidak ditemukan produk yang secara spesifik
            menangani keluhan pilihan Anda. Berikut produk yang cocok untuk jenis kulit dan budget
            Anda, diurutkan berdasarkan popularitas.
          </Alert>
        )}
        {assessment.result_mode === "no_candidate" && (
          <Alert type="warning" className="mt-4">
            <strong>Belum ada produk yang cocok:</strong> tidak ada produk aktif yang sesuai dengan
            jenis kulit, budget, dan preferensi Anda. Coba naikkan budget atau ubah jawaban
            kuesioner.
          </Alert>
        )}

        <section className="mt-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-semibold">3 produk teratas untuk Anda</h2>
            {items.length > 0 && <span className="text-xs text-stone-500">{items.length} produk</span>}
          </div>

          {items.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                icon="🧴"
                title="Tidak ada rekomendasi pada kuesioner ini"
                description="Tidak ada produk aktif yang cocok dengan filter Anda. Coba isi ulang kuesioner dengan budget lebih tinggi atau keluhan yang berbeda."
                action={
                  isOwner ? (
                    <Link href="/quiz" className="btn btn-gold">
                      Isi ulang kuesioner
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div key={item.product.id}>
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-stone-500">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#2e2620] to-[#15110e] text-[11px] font-semibold text-[#eccd99]">
                      {item.rank}
                    </span>
                    Peringkat {item.rank}
                  </div>
                  <ProductCard
                    product={item.product}
                    item={item}
                    assessmentId={assessment.id}
                    initialRating={item.feedbackRating}
                    readOnly={!isOwner}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {items.length > 0 && (
          <p className="mt-5 text-xs leading-relaxed text-stone-500">
            Produk dan harga adalah data dummy untuk prototipe akademik. Rekomendasi bukan
            diagnosis medis; hentikan pemakaian bila terjadi iritasi.
          </p>
        )}
      </div>
    </div>
  );
}
