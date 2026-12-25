"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import Alert from "@/components/Alert";
import { formatTanggal } from "@/lib/labels";
import { activeQuestions, labelForValue } from "@/lib/quiz-config";
import { useQuizQuestions } from "@/lib/useQuizQuestions";
import type { AnswerMap, AssessmentSummary, User } from "@/lib/types";

export default function KuesionerPage() {
  return (
    <Suspense fallback={<KuesionerFallback />}>
      <KuesionerContent />
    </Suspense>
  );
}

function KuesionerFallback() {
  return (
    <div className="page-wrap py-14">
      <div className="mx-auto max-w-2xl">
        <div className="skeleton h-4 w-40" />
        <div className="skeleton mt-4 h-2 w-full" />
        <div className="card mt-5 p-8">
          <div className="skeleton h-7 w-3/4" />
          <div className="skeleton mt-3 h-4 w-1/2" />
          <div className="skeleton mt-6 h-14 w-full" />
        </div>
      </div>
    </div>
  );
}

function KuesionerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("mulai") === "1";
  const questions = activeQuestions(useQuizQuestions());
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [error, setError] = useState<string | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [latest, setLatest] = useState<AssessmentSummary | null>(null);
  const [started, setStarted] = useState(false);
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const initialStepRender = useRef(true);

  // Saat pindah langkah, pindahkan fokus ke judul pertanyaan baru agar pembaca layar
  // langsung mendengar pertanyaan berikutnya (dan fokus tidak hilang saat tombol berganti).
  useEffect(() => {
    if (initialStepRender.current) {
      initialStepRender.current = false;
      return;
    }
    questionHeadingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store" })
        .then(async (res) => (res.ok ? ((await res.json()) as { user: User }).user : null))
        .catch(() => null),
      fetch("/api/assessments", { cache: "no-store" })
        .then(async (res) => {
          if (!res.ok) return null;
          const body = (await res.json().catch(() => ({}))) as {
            assessments?: AssessmentSummary[];
          };
          return body.assessments?.[0] ?? null;
        })
        .catch(() => null),
    ])
      .then(([user, latestAssessment]) => {
        if (!active) return;
        if (user?.role === "admin") setIsAdmin(true);
        if (!user) setNeedLogin(true);
        else setLatest(latestAssessment);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = questions.length;
  const current = questions[step];
  const progress = total === 0 ? 0 : Math.round(((step + 1) / total) * 100);
  const isLast = step >= total - 1;

  function valuesOf(key: string): string[] {
    const value = answers[key];
    if (Array.isArray(value)) return value;
    return typeof value === "string" && value ? [value] : [];
  }

  function selectSingle(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function toggleMulti(key: string, value: string, maxSelect: number) {
    setAnswers((prev) => {
      const currentValues = valuesOf(key);
      if (currentValues.includes(value)) {
        return { ...prev, [key]: currentValues.filter((item) => item !== value) };
      }
      if (currentValues.length >= maxSelect) return prev;
      return { ...prev, [key]: [...currentValues, value] };
    });
    setError(null);
  }

  function validateCurrent(): string | null {
    if (!current) return null;
    const values = valuesOf(current.key);
    if (values.length === 0) return "Pilih salah satu jawaban untuk melanjutkan.";
    if (current.type === "multi" && values.length > current.max_select) {
      return `Pilih maksimal ${current.max_select} jawaban.`;
    }
    return null;
  }

  function next() {
    const problem = validateCurrent();
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setStep((value) => Math.min(total - 1, value + 1));
  }

  function back() {
    setError(null);
    setStep((value) => Math.max(0, value - 1));
  }

  async function submit() {
    const problem = validateCurrent();
    if (problem) {
      setError(problem);
      return;
    }
    if (needLogin) {
      setError("Masuk dulu agar hasil kuesioner bisa disimpan.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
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

  if (isAdmin) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-lg">
          <section className="card p-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-soft text-rose">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold">Admin tidak mengisi kuesioner</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Kuesioner ditujukan untuk pengguna. Akun admin bertugas mengelola pertanyaan dan
              melihat ringkasan hasil.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Link href="/admin/kuesioner" className="btn btn-primary btn-sm">
                Kelola kuesioner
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

  if (checking || total === 0) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-2xl">
          <div className="skeleton h-4 w-40" />
          <div className="skeleton mt-4 h-2 w-full" />
          <div className="card mt-5 p-8">
            <div className="skeleton h-7 w-3/4" />
            <div className="skeleton mt-3 h-4 w-1/2" />
            <div className="skeleton mt-6 h-14 w-full" />
            <div className="skeleton mt-3 h-14 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (latest && !started && !wantsNew) {
    return (
      <div className="page-wrap py-12">
        <div className="mx-auto w-full max-w-2xl">
          <span className="kicker">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Kuesioner kulit
          </span>
          <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
            Kamu sudah punya hasil.
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
            Hasil kuesioner terakhirmu masih tersimpan. Lihat hasilnya dulu, atau isi kuesioner baru
            kalau kondisi kulitmu sudah berubah.
          </p>

          <div className="mt-6 border border-ink/25 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 bg-paper px-5 py-2.5">
              <span className="kicker !text-ink-soft">Hasil terakhir</span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                #{latest.id}
              </span>
            </div>
            <dl className="grid gap-4 p-5 sm:grid-cols-3">
              <div>
                <dt className="kicker !text-[0.55rem] !text-ink-soft">Tanggal</dt>
                <dd className="mt-1 font-display text-lg leading-snug">
                  {formatTanggal(latest.created_at)}
                </dd>
              </div>
              <div>
                <dt className="kicker !text-[0.55rem] !text-ink-soft">Jenis kulit</dt>
                <dd className="mt-1 font-display text-lg leading-snug">
                  {latest.profile.skin_type
                    ? labelForValue(questions, latest.profile.skin_type)
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="kicker !text-[0.55rem] !text-ink-soft">Kebutuhan</dt>
                <dd className="mt-1 font-display text-lg leading-snug">
                  {latest.profile.need ? labelForValue(questions, latest.profile.need) : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={`/hasil/${latest.id}`} className="btn btn-primary">
              Lihat hasil saya
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button type="button" onClick={() => setStarted(true)} className="btn btn-outline">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Isi kuesioner baru
            </button>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-soft">
            Mengisi kuesioner baru akan menambah riwayat. Hasil lama tetap tersimpan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-10">
      <div className="mx-auto w-full max-w-2xl">
        <div className="text-center">
          <span className="eyebrow justify-center">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Kuesioner kulit
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Kenali kebutuhan kulitmu
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Jawab singkat, hasilnya langsung menyesuaikan profilmu.
          </p>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-ink-soft">
            <span>
              Pertanyaan {step + 1} dari {total}
            </span>
            <span>{progress}%</span>
          </div>
          <div
            className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-pink"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Kemajuan kuesioner"
          >
            <div
              className="h-full rounded-full bg-rose transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {needLogin && (
          <Alert type="info" className="mt-4">
            Kamu belum masuk.{" "}
            <Link href="/login" className="font-semibold underline">
              Masuk atau daftar
            </Link>{" "}
            agar hasil kuesioner bisa disimpan ke riwayat.
          </Alert>
        )}

        <section className="card mt-4 p-5 sm:p-7">
          {current && (
            <fieldset aria-labelledby={`quiz-q-${current.key}`}>
              <h2
                id={`quiz-q-${current.key}`}
                ref={questionHeadingRef}
                tabIndex={-1}
                className="scroll-mt-24 font-display text-xl font-bold leading-snug"
              >
                {current.title}
              </h2>
              {current.help && <p className="mt-1 text-sm text-ink-soft">{current.help}</p>}

              {current.type === "multi" && (
                <p className="mt-1 text-xs text-ink-soft">
                  {valuesOf(current.key).length}/{current.max_select} dipilih
                </p>
              )}

              <div
                className={`mt-4 grid gap-2.5 ${
                  current.options.length > 4 ? "sm:grid-cols-2" : ""
                }`}
              >
                {current.options.map((option) => {
                  const selected = valuesOf(current.key).includes(option.value);
                  const full =
                    current.type === "multi" &&
                    !selected &&
                    valuesOf(current.key).length >= current.max_select;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      disabled={full}
                      onClick={() =>
                        current.type === "single"
                          ? selectSingle(current.key, option.value)
                          : toggleMulti(current.key, option.value, current.max_select)
                      }
                      className="option-pill flex w-full items-center justify-between gap-3"
                    >
                      <span>
                        <span className="block">{option.label}</span>
                        {option.hint && (
                          <span className="mt-0.5 block text-xs font-normal text-ink-soft">
                            {option.hint}
                          </span>
                        )}
                      </span>
                      {selected && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {error && (
            <Alert type="error" className="mt-4">
              {error}
            </Alert>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={back}
              disabled={step === 0 || submitting}
              className="btn btn-ghost"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Kembali
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="btn btn-primary"
              >
                {submitting ? "Menghitung..." : "Lihat Rekomendasi"}
              </button>
            ) : (
              <button type="button" onClick={next} className="btn btn-primary">
                Lanjut
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        <p className="mt-4 text-center text-xs leading-relaxed text-ink-soft">
          Hasil rekomendasi bersifat panduan, bukan diagnosis medis.
        </p>
      </div>
    </div>
  );
}
