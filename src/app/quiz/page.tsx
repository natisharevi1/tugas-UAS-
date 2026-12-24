"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@/components/Alert";
import { MAX_CONCERNS, type Concern, type Sensitivity, type SkinType, type TexturePref } from "@/lib/labels";
import {
  budgetKeyOf,
  budgetValueFromOption,
  optionsOf,
  questionOf,
  type QuizQuestion,
} from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type { QuizAnswers, User } from "@/lib/types";

type Draft = {
  skin_type: SkinType | null;
  concerns: Concern[];
  sensitivity: Sensitivity | null;
  budget_max: number | null | undefined; // undefined = belum dijawab
  texture_pref: TexturePref | null;
  prefer_fragrance_free: boolean | null;
  had_irritation: boolean | null;
};

function OptionButton({
  selected,
  disabled,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className="option-pill flex w-full items-center justify-between gap-3"
    >
      <span>{children}</span>
      {selected && (
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-white"
          aria-hidden="true"
        >
          ✓
        </span>
      )}
    </button>
  );
}

/** Daftar pilihan tunggal dengan teks dari konfigurasi admin. */
function ChoiceList({
  question,
  isSelected,
  onSelect,
  columns,
}: {
  question: QuizQuestion | undefined;
  isSelected: (value: string) => boolean;
  onSelect: (value: string) => void;
  columns?: boolean;
}) {
  if (!question) return null;
  return (
    <div className={columns ? "mt-5 grid gap-2.5 sm:grid-cols-2" : "mt-5 grid gap-2.5"}>
      {question.options.map((option) => (
        <OptionButton
          key={option.value}
          selected={isSelected(option.value)}
          onClick={() => onSelect(option.value)}
        >
          {option.label}
          {option.hint && (
            <span className="block text-xs font-normal text-stone-500">{option.hint}</span>
          )}
        </OptionButton>
      ))}
    </div>
  );
}

function AdminBlocked() {
  return (
    <div className="page-wrap py-14">
      <div className="mx-auto max-w-lg">
        <section className="card relative overflow-hidden p-7">
          <span
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#d9b479] via-[#e9c98f] to-[#c97d86]"
            aria-hidden="true"
          />
          <span className="eyebrow">Khusus pengguna</span>
          <h1 className="mt-2 font-display text-2xl font-semibold">Admin tidak mengisi kuesioner</h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Kuesioner dipakai untuk mengumpulkan data pengguna. Akun admin bertugas mengelola
            pertanyaan dan melihat ringkasan hasil, bukan mengisi jawaban.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/admin/kuesioner" className="btn btn-gold btn-sm">
              Edit teks kuesioner
            </Link>
            <Link href="/admin" className="btn btn-outline btn-sm">
              Ke dashboard
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function QuizPage() {
  const router = useRouter();
  const questions = useQuizQuestions();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({
    skin_type: null,
    concerns: [],
    sensitivity: null,
    budget_max: undefined,
    texture_pref: null,
    prefer_fragrance_free: null,
    had_irritation: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function toggleConcern(concern: Concern) {
    setError(null);
    setDraft((prev) => {
      if (prev.concerns.includes(concern)) {
        return { ...prev, concerns: prev.concerns.filter((c) => c !== concern) };
      }
      if (prev.concerns.length >= MAX_CONCERNS) return prev;
      return { ...prev, concerns: [...prev.concerns, concern] };
    });
  }

  function validateStep(): string | null {
    switch (step) {
      case 0:
        return draft.skin_type ? null : "Pilih salah satu jenis kulit Anda.";
      case 1:
        return draft.concerns.length >= 1
          ? null
          : "Pilih minimal 1 keluhan utama (maksimal 3).";
      case 2:
        return draft.sensitivity ? null : "Pilih tingkat sensitivitas kulit Anda.";
      case 3:
        return draft.budget_max !== undefined ? null : "Pilih salah satu rentang budget.";
      case 4:
        return draft.texture_pref ? null : "Pilih preferensi tekstur produk.";
      case 5:
        return draft.prefer_fragrance_free !== null
          ? null
          : "Pilih ya atau tidak untuk produk bebas parfum.";
      case 6:
        return draft.had_irritation !== null
          ? null
          : "Pilih ya atau tidak untuk riwayat iritasi.";
      default:
        return null;
    }
  }

  function next() {
    const problem = validateStep();
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setStep((s) => Math.min(questions.length - 1, s + 1));
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  async function submit() {
    const problem = validateStep();
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError(null);
    setNeedLogin(false);

    const payload: QuizAnswers = {
      skin_type: draft.skin_type!,
      concerns: draft.concerns,
      sensitivity: draft.sensitivity!,
      budget_max: draft.budget_max === undefined ? null : draft.budget_max,
      texture_pref: draft.texture_pref!,
      prefer_fragrance_free: draft.prefer_fragrance_free!,
      had_irritation: draft.had_irritation!,
    };

    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        assessment_id?: number;
        error?: string;
      };
      if (res.status === 401) {
        setNeedLogin(true);
        return;
      }
      if (!res.ok || !data.assessment_id) {
        setError(data.error ?? "Gagal menyimpan kuesioner. Silakan coba lagi.");
        return;
      }
      router.push(`/hasil/${data.assessment_id}`);
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isAdmin) return <AdminBlocked />;

  const totalSteps = questions.length;
  const current = questions[step];
  const progress = Math.round(((step + 1) / totalSteps) * 100);
  const isLast = step === totalSteps - 1;

  return (
    <div className="page-wrap py-10">
      <div className="mx-auto w-full max-w-2xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Kuesioner
              kulit
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Kenali kebutuhan kulitmu
            </h1>
          </div>
          <span className="rounded-full border border-[#e7d6bf] bg-white/70 px-3 py-1.5 text-xs font-semibold text-stone-600">
            Langkah <span className="text-gold-dark">{step + 1}</span> / {totalSteps}
          </span>
        </div>

        <div
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#eadfd0]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Kemajuan kuesioner"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#d9b479] to-[#a97736] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <section className="card relative mt-5 overflow-hidden p-6 sm:p-8">
          <span
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#d9b479] via-[#e9c98f] to-[#c97d86]"
            aria-hidden="true"
          />
          <fieldset>
            <legend className="font-display text-xl font-semibold">
              {current?.title ?? "Kuesioner"}
            </legend>
            {current?.help && <p className="mt-1 text-sm text-stone-600">{current.help}</p>}

            {step === 0 && (
              <ChoiceList
                question={questionOf(questions, "skin_type")}
                isSelected={(value) => draft.skin_type === (value as SkinType)}
                onSelect={(value) => update("skin_type", value as SkinType)}
              />
            )}

            {step === 1 && (
              <>
                <p className="mt-1 text-xs text-stone-500">
                  {draft.concerns.length}/{MAX_CONCERNS} dipilih
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {optionsOf(questions, "concerns").map((option) => {
                    const concern = option.value as Concern;
                    const selected = draft.concerns.includes(concern);
                    const full = !selected && draft.concerns.length >= MAX_CONCERNS;
                    return (
                      <OptionButton
                        key={option.value}
                        selected={selected}
                        disabled={full}
                        onClick={() => toggleConcern(concern)}
                      >
                        {option.label}
                        {option.hint && (
                          <span className="block text-xs font-normal text-stone-500">
                            {option.hint}
                          </span>
                        )}
                      </OptionButton>
                    );
                  })}
                </div>
              </>
            )}

            {step === 2 && (
              <ChoiceList
                question={questionOf(questions, "sensitivity")}
                isSelected={(value) => draft.sensitivity === (value as Sensitivity)}
                onSelect={(value) => update("sensitivity", value as Sensitivity)}
              />
            )}

            {step === 3 && (
              <ChoiceList
                columns
                question={questionOf(questions, "budget_max")}
                isSelected={(value) => draft.budget_max !== undefined && budgetKeyOf(draft.budget_max) === value}
                onSelect={(value) => update("budget_max", budgetValueFromOption(value))}
              />
            )}

            {step === 4 && (
              <ChoiceList
                question={questionOf(questions, "texture_pref")}
                isSelected={(value) => draft.texture_pref === (value as TexturePref)}
                onSelect={(value) => update("texture_pref", value as TexturePref)}
              />
            )}

            {step === 5 && (
              <ChoiceList
                columns
                question={questionOf(questions, "prefer_fragrance_free")}
                isSelected={(value) =>
                  draft.prefer_fragrance_free !== null &&
                  String(draft.prefer_fragrance_free) === value
                }
                onSelect={(value) => update("prefer_fragrance_free", value === "true")}
              />
            )}

            {step === 6 && (
              <ChoiceList
                columns
                question={questionOf(questions, "had_irritation")}
                isSelected={(value) =>
                  draft.had_irritation !== null && String(draft.had_irritation) === value
                }
                onSelect={(value) => update("had_irritation", value === "true")}
              />
            )}
          </fieldset>

          {error && (
            <Alert type="error" className="mt-5">
              {error}
            </Alert>
          )}
          {needLogin && (
            <Alert type="warning" className="mt-5">
              Anda belum masuk.{" "}
              <Link href="/login" className="font-semibold underline">
                Masuk di sini
              </Link>{" "}
              agar jawaban kuesioner bisa disimpan.
            </Alert>
          )}

          <div className="mt-7 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={back}
              disabled={step === 0 || submitting}
              className="btn btn-ghost"
            >
              ← Kembali
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="btn btn-gold"
              >
                {submitting ? "Menghitung rekomendasi..." : "Lihat rekomendasi ✨"}
              </button>
            ) : (
              <button type="button" onClick={next} className="btn btn-primary">
                Lanjut →
              </button>
            )}
          </div>
        </section>

        <p className="mt-4 text-center text-xs leading-relaxed text-stone-500">
          Jawaban Anda disimpan untuk menampilkan riwayat rekomendasi. Hasil bersifat informatif
          dan bukan diagnosis medis.
        </p>
      </div>
    </div>
  );
}
