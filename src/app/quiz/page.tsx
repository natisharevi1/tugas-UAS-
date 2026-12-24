"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@/components/Alert";
import {
  BUDGET_OPTIONS,
  CONCERNS,
  CONCERN_LABELS,
  MAX_CONCERNS,
  SENSITIVITIES,
  SENSITIVITY_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  TEXTURE_PREFS,
  TEXTURE_PREF_LABELS,
  type Concern,
  type Sensitivity,
  type SkinType,
  type TexturePref,
} from "@/lib/labels";
import type { QuizAnswers } from "@/lib/types";

type Draft = {
  skin_type: SkinType | null;
  concerns: Concern[];
  sensitivity: Sensitivity | null;
  budget_max: number | null | undefined; // undefined = belum dijawab
  texture_pref: TexturePref | null;
  prefer_fragrance_free: boolean | null;
  had_irritation: boolean | null;
};

const TOTAL_STEPS = 7;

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

export default function QuizPage() {
  const router = useRouter();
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
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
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

  const progress = Math.round(((step + 1) / TOTAL_STEPS) * 100);
  const isLast = step === TOTAL_STEPS - 1;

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
            Langkah <span className="text-gold-dark">{step + 1}</span> / {TOTAL_STEPS}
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
          {step === 0 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Bagaimana kondisi jenis kulit Anda sehari-hari?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Pilih yang paling menggambarkan kulit wajah Anda.
              </p>
              <div className="mt-5 grid gap-2.5">
                {SKIN_TYPES.map((skin) => (
                  <OptionButton
                    key={skin}
                    selected={draft.skin_type === skin}
                    onClick={() => update("skin_type", skin)}
                  >
                    {SKIN_TYPE_LABELS[skin]}
                    <span className="block text-xs font-normal text-stone-500">
                      {skin === "normal" && "Kulit terasa nyaman, tidak terlalu kering atau berminyak."}
                      {skin === "dry" && "Kulit terasa kencang, kasar, atau kadang mengelupas."}
                      {skin === "oily" && "Kulit cepat berminyak, terutama di area T."}
                      {skin === "combination" && "Berminyak di area T, tetapi kering di pipi."}
                      {skin === "sensitive" && "Kulit mudah kemerahan, gatal, atau perih."}
                    </span>
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Apa keluhan utama kulit Anda?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Pilih 1 sampai {MAX_CONCERNS} keluhan ({draft.concerns.length}/{MAX_CONCERNS}{" "}
                dipilih).
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {CONCERNS.map((concern) => {
                  const selected = draft.concerns.includes(concern);
                  const full = !selected && draft.concerns.length >= MAX_CONCERNS;
                  return (
                    <OptionButton
                      key={concern}
                      selected={selected}
                      disabled={full}
                      onClick={() => toggleConcern(concern)}
                    >
                      {CONCERN_LABELS[concern]}
                    </OptionButton>
                  );
                })}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Seberapa sensitif kulit Anda?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Sensitivitas membantu sistem memilih produk yang lebih aman.
              </p>
              <div className="mt-5 grid gap-2.5">
                {SENSITIVITIES.map((sens) => (
                  <OptionButton
                    key={sens}
                    selected={draft.sensitivity === sens}
                    onClick={() => update("sensitivity", sens)}
                  >
                    {SENSITIVITY_LABELS[sens]}
                    <span className="block text-xs font-normal text-stone-500">
                      {sens === "low" && "Jarang bereaksi terhadap produk baru."}
                      {sens === "medium" && "Kadang terasa perih atau memerah dengan produk tertentu."}
                      {sens === "high" && "Sering iritasi atau mudah bereaksi terhadap produk baru."}
                    </span>
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Berapa budget maksimal untuk satu produk?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Produk di atas budget tidak akan direkomendasikan.
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {BUDGET_OPTIONS.map((option) => (
                  <OptionButton
                    key={option.label}
                    selected={draft.budget_max !== undefined && draft.budget_max === option.value}
                    onClick={() => update("budget_max", option.value)}
                  >
                    {option.label}
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          {step === 4 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Tekstur produk seperti apa yang Anda sukai?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Pilihan &ldquo;Apa saja&rdquo; berarti tekstur tidak memengaruhi skor.
              </p>
              <div className="mt-5 grid gap-2.5">
                {TEXTURE_PREFS.map((pref) => (
                  <OptionButton
                    key={pref}
                    selected={draft.texture_pref === pref}
                    onClick={() => update("texture_pref", pref)}
                  >
                    {TEXTURE_PREF_LABELS[pref]}
                    <span className="block text-xs font-normal text-stone-500">
                      {pref === "light" && "Mudah meresap, tidak terasa lengket."}
                      {pref === "rich" && "Lebih pekat dan melembapkan intensif."}
                      {pref === "any" && "Tidak ada preferensi khusus."}
                    </span>
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          {step === 5 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Apakah Anda ingin produk yang wajib bebas parfum?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Jika ya, produk berparfum tidak akan masuk rekomendasi.
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <OptionButton
                  selected={draft.prefer_fragrance_free === true}
                  onClick={() => update("prefer_fragrance_free", true)}
                >
                  Ya, wajib bebas parfum
                </OptionButton>
                <OptionButton
                  selected={draft.prefer_fragrance_free === false}
                  onClick={() => update("prefer_fragrance_free", false)}
                >
                  Tidak apa-apa berparfum
                </OptionButton>
              </div>
            </fieldset>
          )}

          {step === 6 && (
            <fieldset>
              <legend className="font-display text-xl font-semibold">
                Apakah Anda pernah mengalami iritasi akibat produk skincare?
              </legend>
              <p className="mt-1 text-sm text-stone-600">
                Bila pernah, sistem otomatis memprioritaskan produk yang lebih lembut (bebas
                parfum dan bebas alkohol).
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <OptionButton
                  selected={draft.had_irritation === true}
                  onClick={() => update("had_irritation", true)}
                >
                  Ya, pernah
                </OptionButton>
                <OptionButton
                  selected={draft.had_irritation === false}
                  onClick={() => update("had_irritation", false)}
                >
                  Tidak pernah
                </OptionButton>
              </div>
            </fieldset>
          )}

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
