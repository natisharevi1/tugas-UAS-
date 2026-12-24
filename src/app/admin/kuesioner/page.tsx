"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import { DEFAULT_QUIZ_QUESTIONS, type QuizQuestion } from "@/lib/quiz-config";

type Notice = { type: "success" | "error"; text: string } | null;

const KEY_HINTS: Record<string, string> = {
  skin_type: "Dipakai sebagai filter wajib jenis kulit.",
  concerns: "Dipakai untuk skor kemiripan (bobot 3).",
  sensitivity: "Mempengaruhi filter bebas parfum dan bobot bebas alkohol.",
  budget_max: "Dipakai sebagai filter wajib harga.",
  texture_pref: "Dipakai untuk skor tekstur produk.",
  prefer_fragrance_free: "Menambah syarat bebas parfum bila dipilih.",
  had_irritation: "Menambah syarat bebas parfum dan alkohol.",
};

export default function AdminKuesionerPage() {
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/quiz-questions", { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as {
          questions?: QuizQuestion[];
          error?: string;
        };
        if (res.status === 401 || res.status === 403) {
          if (active) setForbidden(true);
          return null;
        }
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat teks kuesioner.");
        return body.questions ?? [];
      })
      .then((list) => {
        if (list && active) setQuestions(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat teks kuesioner.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateQuestion(index: number, patch: Partial<Pick<QuizQuestion, "title" | "help">>) {
    setQuestions((prev) =>
      prev ? prev.map((q, i) => (i === index ? { ...q, ...patch } : q)) : prev,
    );
    setNotice(null);
  }

  function updateOption(
    questionIndex: number,
    optionIndex: number,
    patch: { label?: string; hint?: string },
  ) {
    setQuestions((prev) =>
      prev
        ? prev.map((q, qi) =>
            qi === questionIndex
              ? {
                  ...q,
                  options: q.options.map((option, oi) =>
                    oi === optionIndex ? { ...option, ...patch } : option,
                  ),
                }
              : q,
          )
        : prev,
    );
    setNotice(null);
  }

  async function save() {
    if (!questions) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/quiz-questions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        questions?: QuizQuestion[];
        error?: string;
      };
      if (!res.ok || !data.questions) {
        setNotice({ type: "error", text: data.error ?? "Gagal menyimpan teks kuesioner." });
        return;
      }
      setQuestions(data.questions);
      setNotice({ type: "success", text: "Teks kuesioner tersimpan dan langsung dipakai halaman /quiz." });
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="page-wrap py-10">
        <div className="mx-auto max-w-3xl">
          <div className="skeleton h-8 w-64" />
          <div className="skeleton mt-3 h-4 w-96" />
          <div className="skeleton mt-6 h-64 w-full" />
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
            </Link>
            .
          </Alert>
        </div>
      </div>
    );
  }

  if (error || !questions) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-md">
          <Alert type="error">{error ?? "Teks kuesioner tidak dapat dimuat."}</Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Admin
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Kelola teks kuesioner
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Ubah judul, penjelasan, dan label pilihan. Perubahan langsung dipakai halaman
              kuesioner pengguna setelah disimpan.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin" className="btn btn-ghost btn-sm">
              ← Dashboard
            </Link>
            <button type="button" onClick={save} disabled={saving} className="btn btn-gold btn-sm">
              {saving ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </div>
        </div>

        <Alert type="info" className="mt-5">
          <strong>Yang tidak bisa diubah:</strong> jumlah pertanyaan (7) dan nilai di balik setiap
          pilihan. Nilai itu dipakai filter dan perhitungan cosine similarity, jadi mengubahnya
          akan merusak rekomendasi. Label boleh diganti bebas.
        </Alert>

        {notice && (
          <Alert type={notice.type} className="mt-4">
            {notice.text}
          </Alert>
        )}

        <div className="mt-5 space-y-4">
          {questions.map((question, questionIndex) => (
            <section key={question.key} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold">
                  Langkah {questionIndex + 1}
                </h2>
                <span className="chip chip-gold font-mono">{question.key}</span>
              </div>
              <p className="mt-1 text-xs text-stone-500">{KEY_HINTS[question.key]}</p>

              <label className="mt-4 block">
                <span className="field-label">Judul pertanyaan</span>
                <input
                  type="text"
                  className="field-input"
                  value={question.title}
                  maxLength={160}
                  onChange={(event) =>
                    updateQuestion(questionIndex, { title: event.target.value })
                  }
                />
              </label>

              <label className="mt-3 block">
                <span className="field-label">Penjelasan singkat</span>
                <textarea
                  className="field-input min-h-[64px] resize-y"
                  value={question.help}
                  maxLength={300}
                  onChange={(event) => updateQuestion(questionIndex, { help: event.target.value })}
                />
              </label>

              <div className="mt-4">
                <p className="field-label">Label pilihan</p>
                <div className="space-y-2.5">
                  {question.options.map((option, optionIndex) => (
                    <div
                      key={option.value}
                      className="grid gap-2 rounded-xl border border-[#eee1d2] bg-[#fffdfa] p-3 sm:grid-cols-[1fr_1fr]"
                    >
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                          Teks yang dilihat pengguna
                        </span>
                        <input
                          type="text"
                          className="field-input"
                          value={option.label}
                          maxLength={80}
                          onChange={(event) =>
                            updateOption(questionIndex, optionIndex, { label: event.target.value })
                          }
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                          Petunjuk (boleh kosong)
                        </span>
                        <input
                          type="text"
                          className="field-input"
                          value={option.hint ?? ""}
                          maxLength={120}
                          onChange={(event) =>
                            updateOption(questionIndex, optionIndex, { hint: event.target.value })
                          }
                        />
                      </label>
                      <p className="text-[11px] text-stone-500 sm:col-span-2">
                        Nilai tetap: <code className="font-mono text-gold-dark">{option.value}</code>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuestions(DEFAULT_QUIZ_QUESTIONS);
              setNotice({ type: "success", text: "Teks bawaan dimuat. Klik Simpan untuk menerapkannya." });
            }}
          >
            Muat teks bawaan
          </button>
          <button type="button" onClick={save} disabled={saving} className="btn btn-gold">
            {saving ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-stone-500">
          Catatan: perubahan hanya mengubah tampilan teks. Jawaban yang sudah tersimpan tetap
          memakai nilai aslinya, sehingga riwayat lama tidak rusak.
        </p>
      </div>
    </div>
  );
}
