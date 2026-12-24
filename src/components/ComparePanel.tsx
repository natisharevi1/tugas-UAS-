"use client";

import Image from "next/image";
import { useState } from "react";
import { GitCompare, ImageIcon, Loader2, X } from "lucide-react";
import Alert from "@/components/Alert";
import { SENSITIVITY_LABELS, formatTanggal } from "@/lib/labels";
import { labelForValue } from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type {
  AssessmentDetail,
  AssessmentItem,
  AssessmentSummary,
} from "@/lib/types";

type Side = { assessment: AssessmentDetail; items: AssessmentItem[] };

function optionLabel(questions: ReturnType<typeof useQuizQuestions>, item: AssessmentSummary) {
  const skin = item.profile.skin_type
    ? labelForValue(questions, item.profile.skin_type)
    : "Tanpa jenis kulit";
  return `#${item.id} · ${formatTanggal(item.created_at)} · ${skin}`;
}

function CompareColumn({
  title,
  side,
  questions,
}: {
  title: string;
  side: Side;
  questions: ReturnType<typeof useQuizQuestions>;
}) {
  const { assessment, items } = side;
  const profile = assessment.profile;

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-bold">{title}</h3>
        <span className="text-xs text-ink-soft">#{assessment.id}</span>
      </div>
      <p className="mt-0.5 text-xs text-ink-soft">{formatTanggal(assessment.created_at)}</p>

      <dl className="mt-3 space-y-2.5 text-xs">
        <div>
          <dt className="font-semibold text-ink-soft">Jenis kulit</dt>
          <dd className="mt-0.5 text-ink">
            {profile.skin_type ? labelForValue(questions, profile.skin_type) : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-soft">Sensitivitas</dt>
          <dd className="mt-0.5 text-ink">
            {profile.sensitivity ? SENSITIVITY_LABELS[profile.sensitivity] : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-soft">Kebutuhan skincare</dt>
          <dd className="mt-0.5 text-ink">
            {profile.need ? labelForValue(questions, profile.need) : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-soft">Permasalahan kulit</dt>
          <dd className="mt-0.5 text-ink">
            {profile.concerns.length > 0
              ? profile.concerns.map((concern) => labelForValue(questions, concern)).join(", ")
              : "Tidak ada masalah khusus"}
          </dd>
        </div>
      </dl>

      <div className="mt-3 border-t border-line pt-3">
        <p className="text-xs font-semibold text-ink-soft">Produk yang direkomendasikan</p>
        {items.length === 0 ? (
          <p className="mt-1.5 text-xs text-ink-soft">Belum ada produk.</p>
        ) : (
          <ul className="mt-1.5 space-y-2">
            {items.map((item) => (
              <li key={item.product.id} className="flex items-center gap-2">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                  {item.product.image_url ? (
                    <Image
                      src={item.product.image_url}
                      unoptimized
                      alt=""
                      fill
                      sizes="36px"
                      className="object-contain p-0.5"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-rose/50">
                      <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="min-w-0 text-xs leading-snug">
                  <span className="font-semibold text-ink">{item.rank}.</span>{" "}
                  <span className="text-ink">{item.product.name}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function ComparePanel({ items }: { items: AssessmentSummary[] }) {
  const questions = useQuizQuestions();
  const [open, setOpen] = useState(false);
  const [leftId, setLeftId] = useState(items[1] ? String(items[1].id) : "");
  const [rightId, setRightId] = useState(items[0] ? String(items[0].id) : "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ left: Side; right: Side } | null>(null);

  if (items.length < 2) return null;

  async function loadSide(id: string): Promise<Side> {
    const res = await fetch(`/api/assessments/${id}`, { cache: "no-store" });
    const body = (await res.json().catch(() => ({}))) as Partial<Side> & { error?: string };
    if (!res.ok || !body.assessment || !body.items) {
      throw new Error(body.error ?? "Gagal memuat hasil kuesioner.");
    }
    return { assessment: body.assessment, items: body.items };
  }

  async function compare() {
    if (!leftId || !rightId) {
      setError("Pilih dua hasil kuesioner terlebih dahulu.");
      return;
    }
    if (leftId === rightId) {
      setError("Pilih dua hasil yang berbeda.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const [left, right] = await Promise.all([loadSide(leftId), loadSide(rightId)]);
      setResult({ left, right });
    } catch (err: unknown) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Gagal membandingkan hasil.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card mt-4 p-4 sm:p-5" aria-label="Bandingkan hasil kuesioner">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <GitCompare className="h-4 w-4 text-rose-dark" aria-hidden="true" />
            Bandingkan hasil
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Pilih dua riwayat untuk melihat perbedaan jawaban dan produk yang direkomendasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="btn btn-outline btn-sm"
          aria-expanded={open}
        >
          {open ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Tutup
            </>
          ) : (
            <>
              <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
              Bandingkan
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-line pt-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="block text-xs font-semibold text-ink-soft">
              Hasil pertama
              <select
                value={leftId}
                onChange={(event) => setLeftId(event.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {optionLabel(questions, item)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-ink-soft">
              Hasil kedua
              <select
                value={rightId}
                onChange={(event) => setRightId(event.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {optionLabel(questions, item)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={compare}
              disabled={loading}
              className="btn btn-primary btn-sm"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {loading ? "Memuat…" : "Bandingkan"}
            </button>
          </div>

          {error && (
            <Alert type="error" className="mt-3">
              {error}
            </Alert>
          )}

          {result && (
            <div className="mt-4">
              <div className="grid gap-3 md:grid-cols-2">
                <CompareColumn title="Hasil pertama" side={result.left} questions={questions} />
                <CompareColumn title="Hasil kedua" side={result.right} questions={questions} />
              </div>
              <p className="mt-3 rounded-xl bg-pink-soft p-3 text-xs leading-relaxed text-ink-soft">
                Perbandingan ini hanya menunjukkan perbedaan jawaban dan produk. Sistem tidak
                menilai kondisi kulit membaik atau memburuk karena bukan alat diagnosis medis.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
