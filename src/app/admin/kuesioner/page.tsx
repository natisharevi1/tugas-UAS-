"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import Alert from "@/components/Alert";
import {
  QUIZ_DIMENSIONS,
  QUIZ_DIMENSION_LABELS,
  allowedValues,
  type QuizDimension,
  type QuizOption,
  type QuizQuestion,
} from "@/lib/quiz-config";

type Notice = { type: "success" | "error" | "info"; text: string } | null;

type Draft = {
  key: string;
  title: string;
  help: string;
  type: "single" | "multi";
  dimension: QuizDimension;
  weight: number;
  max_select: number;
  is_active: boolean;
  options: QuizOption[];
};

const EMPTY_DRAFT: Draft = {
  key: "",
  title: "",
  help: "",
  type: "single",
  dimension: "info",
  weight: 1,
  max_select: 1,
  is_active: true,
  options: [],
};

function toDraft(question: QuizQuestion): Draft {
  return {
    key: question.key,
    title: question.title,
    help: question.help,
    type: question.type,
    dimension: question.dimension,
    weight: question.weight,
    max_select: question.max_select,
    is_active: question.is_active,
    options: question.options.map((option) => ({ ...option })),
  };
}

export default function AdminKuesionerPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<QuizQuestion | null>(null);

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
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat kuesioner.");
        return body.questions ?? [];
      })
      .then((list) => {
        if (list && active) setQuestions(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat kuesioner.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setDraft({ ...EMPTY_DRAFT, options: [] });
    setEditingKey(null);
    setNotice(null);
  }

  function openEdit(question: QuizQuestion) {
    setDraft(toDraft(question));
    setEditingKey(question.key);
    setNotice(null);
  }

  function closeForm() {
    setDraft(null);
    setEditingKey(null);
  }

  function setDraftField<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function setOption(index: number, patch: Partial<QuizOption>) {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            options: prev.options.map((option, i) =>
              i === index ? { ...option, ...patch } : option,
            ),
          }
        : prev,
    );
  }

  function addOption() {
    setDraft((prev) => {
      if (!prev) return prev;
      const allowed = allowedValues(prev.dimension);
      const used = prev.options.map((option) => option.value);
      const nextValue = allowed?.find((value) => !used.includes(value)) ?? "";
      return {
        ...prev,
        options: [...prev.options, { value: nextValue, label: "" }],
      };
    });
  }

  function removeOption(index: number) {
    setDraft((prev) =>
      prev ? { ...prev, options: prev.options.filter((_, i) => i !== index) } : prev,
    );
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    setNotice(null);
    try {
      const body = {
        title: draft.title,
        help: draft.help,
        type: draft.type,
        dimension: draft.dimension,
        weight: draft.weight,
        max_select: draft.max_select,
        is_active: draft.is_active,
        options: draft.options,
        ...(editingKey ? {} : { key: draft.key }),
      };
      const res = await fetch(
        editingKey
          ? `/api/admin/quiz-questions/${encodeURIComponent(editingKey)}`
          : "/api/admin/quiz-questions",
        {
          method: editingKey ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        question?: QuizQuestion;
        error?: string;
      };
      if (!res.ok || !data.question) {
        setNotice({ type: "error", text: data.error ?? "Gagal menyimpan pertanyaan." });
        return;
      }
      const saved = data.question;
      setQuestions((prev) =>
        editingKey
          ? prev.map((question) => (question.key === saved.key ? saved : question))
          : [...prev, saved],
      );
      setNotice({
        type: "success",
        text: editingKey ? "Pertanyaan diperbarui." : "Pertanyaan baru ditambahkan.",
      });
      closeForm();
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[index], next[target]] = [next[target], next[index]];
    const renumbered = next.map((question, i) => ({ ...question, step: i + 1 }));
    setQuestions(renumbered);
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/quiz-questions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keys: renumbered.map((question) => question.key) }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        questions?: QuizQuestion[];
        error?: string;
      };
      if (!res.ok || !data.questions) {
        setNotice({ type: "error", text: data.error ?? "Gagal menyimpan urutan." });
        return;
      }
      setQuestions(data.questions);
      setNotice({ type: "success", text: "Urutan pertanyaan disimpan." });
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const target = deleting;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/quiz-questions/${encodeURIComponent(target.key)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: "error", text: data.error ?? "Gagal menghapus pertanyaan." });
        setDeleting(null);
        return;
      }
      setQuestions((prev) =>
        prev.filter((question) => question.key !== target.key).map((question, i) => ({
          ...question,
          step: i + 1,
        })),
      );
      setNotice({ type: "success", text: "Pertanyaan dihapus." });
      setDeleting(null);
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setBusy(false);
    }
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-md py-14">
        <Alert type="warning">
          Halaman ini hanya untuk admin.{" "}
          <Link href="/login" className="font-semibold underline">
            Masuk sebagai admin
          </Link>
          .
        </Alert>
      </div>
    );
  }

  const optionValues = draft ? allowedValues(draft.dimension) : null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Kelola Kuesioner</span>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Pertanyaan &amp; aturan
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Kelola pertanyaan, pilihan jawaban, urutan, dan bobot rekomendasi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/aturan" className="btn btn-outline btn-sm">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Aturan rekomendasi
          </Link>
          <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Tambah pertanyaan
          </button>
        </div>
      </div>

      {notice && (
        <Alert type={notice.type} className="mt-4">
          <div className="flex items-start justify-between gap-3">
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 text-xs font-semibold underline"
            >
              Tutup
            </button>
          </div>
        </Alert>
      )}

      {error && (
        <Alert type="error" className="mt-4">
          {error}
        </Alert>
      )}

      <div className="card mt-4 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : questions.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-soft">
            Belum ada pertanyaan. Klik “Tambah pertanyaan”.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-pink-soft text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-semibold">No</th>
                  <th className="px-4 py-3 font-semibold">Pertanyaan</th>
                  <th className="px-4 py-3 font-semibold">Dimensi</th>
                  <th className="px-4 py-3 font-semibold">Pilihan</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {questions.map((question, index) => (
                  <tr key={question.key} className={question.is_active ? "" : "bg-[#fcfafb] text-ink-soft"}>
                    <td className="px-4 py-3 font-semibold">{index + 1}</td>
                    <td className="px-4 py-3">
                      <p className="max-w-[280px] truncate font-semibold text-ink">{question.title}</p>
                      <p className="text-xs text-ink-soft">
                        <span className="font-mono">{question.key}</span> · {question.type === "single" ? "satu jawaban" : "multi jawaban"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="chip chip-lavender">{QUIZ_DIMENSION_LABELS[question.dimension]}</span>
                      <p className="mt-1 text-xs text-ink-soft">Bobot {question.weight}</p>
                    </td>
                    <td className="px-4 py-3">{question.options.length} pilihan</td>
                    <td className="px-4 py-3">
                      {question.is_active ? (
                        <span className="chip chip-rose">Aktif</span>
                      ) : (
                        <span className="chip">Nonaktif</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => move(index, -1)}
                          disabled={index === 0 || busy}
                          className="btn btn-ghost btn-sm"
                          aria-label="Naikkan urutan"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(index, 1)}
                          disabled={index === questions.length - 1 || busy}
                          className="btn btn-ghost btn-sm"
                          aria-label="Turunkan urutan"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button type="button" onClick={() => openEdit(question)} className="btn btn-outline btn-sm">
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(question)}
                          className="btn btn-danger btn-sm"
                          aria-label={`Hapus pertanyaan ${question.title}`}
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Dimensi dan bobot menentukan cara jawaban dipakai menghitung rekomendasi. Jenis kulit
        menjadi filter utama, keluhan/kebutuhan/tekstur menambah skor kecocokan.
      </p>

      {/* Modal form */}
      {draft && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-form-title"
        >
          <div className="card my-6 w-full max-w-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="quiz-form-title" className="font-display text-xl font-bold">
                  {editingKey ? "Ubah pertanyaan" : "Tambah pertanyaan"}
                </h2>
                <p className="mt-0.5 text-sm text-ink-soft">
                  Perubahan langsung dipakai halaman kuesioner.
                </p>
              </div>
              <button type="button" onClick={closeForm} className="btn btn-ghost btn-sm" aria-label="Tutup form">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-key" className="field-label">
                    Kunci pertanyaan
                  </label>
                  <input
                    id="q-key"
                    type="text"
                    value={draft.key}
                    disabled={Boolean(editingKey)}
                    onChange={(event) => setDraftField("key", event.target.value.toLowerCase())}
                    className="field-input font-mono disabled:bg-[#fbf5f7]"
                    placeholder="mis. skin_type"
                  />
                </div>
                <div>
                  <label htmlFor="q-type" className="field-label">
                    Tipe jawaban
                  </label>
                  <select
                    id="q-type"
                    value={draft.type}
                    onChange={(event) => setDraftField("type", event.target.value as "single" | "multi")}
                    className="field-input"
                  >
                    <option value="single">Satu jawaban</option>
                    <option value="multi">Banyak jawaban</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="q-title" className="field-label">
                  Judul pertanyaan
                </label>
                <input
                  id="q-title"
                  type="text"
                  value={draft.title}
                  onChange={(event) => setDraftField("title", event.target.value)}
                  className="field-input"
                  placeholder="Apa jenis kulit wajahmu?"
                />
              </div>

              <div>
                <label htmlFor="q-help" className="field-label">
                  Penjelasan singkat (boleh kosong)
                </label>
                <input
                  id="q-help"
                  type="text"
                  value={draft.help}
                  onChange={(event) => setDraftField("help", event.target.value)}
                  className="field-input"
                  placeholder="Pilih yang paling menggambarkan kondisi kulitmu."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="q-dim" className="field-label">
                    Dimensi rekomendasi
                  </label>
                  <select
                    id="q-dim"
                    value={draft.dimension}
                    onChange={(event) => setDraftField("dimension", event.target.value as QuizDimension)}
                    className="field-input"
                  >
                    {QUIZ_DIMENSIONS.map((dimension) => (
                      <option key={dimension} value={dimension}>
                        {QUIZ_DIMENSION_LABELS[dimension]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="q-weight" className="field-label">
                    Bobot (0–10)
                  </label>
                  <input
                    id="q-weight"
                    type="number"
                    min={0}
                    max={10}
                    value={draft.weight}
                    onChange={(event) => setDraftField("weight", Number(event.target.value))}
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="q-max" className="field-label">
                    Maks. pilihan
                  </label>
                  <input
                    id="q-max"
                    type="number"
                    min={1}
                    max={12}
                    value={draft.type === "single" ? 1 : draft.max_select}
                    disabled={draft.type === "single"}
                    onChange={(event) => setDraftField("max_select", Number(event.target.value))}
                    className="field-input disabled:bg-[#fbf5f7]"
                  />
                </div>
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={draft.is_active}
                  onChange={(event) => setDraftField("is_active", event.target.checked)}
                  className="h-4 w-4 accent-[#e97b9d]"
                />
                Pertanyaan aktif
              </label>

              <div>
                <div className="flex items-center justify-between">
                  <p className="field-label !mb-0">Pilihan jawaban</p>
                  <button type="button" onClick={addOption} className="btn btn-outline btn-sm">
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Tambah pilihan
                  </button>
                </div>

                <div className="mt-2 space-y-2">
                  {draft.options.length === 0 && (
                    <p className="rounded-lg bg-pink-soft p-3 text-xs text-ink-soft">
                      Belum ada pilihan. Tambahkan minimal 2 pilihan.
                    </p>
                  )}
                  {draft.options.map((option, index) => (
                    <div key={index} className="grid gap-2 rounded-lg border border-line p-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]">
                      {optionValues ? (
                        <select
                          value={option.value}
                          onChange={(event) => setOption(index, { value: event.target.value })}
                          className="field-input"
                          aria-label={`Nilai pilihan ${index + 1}`}
                        >
                          <option value="">Pilih nilai</option>
                          {optionValues.map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={option.value}
                          onChange={(event) => setOption(index, { value: event.target.value })}
                          className="field-input font-mono"
                          placeholder="nilai"
                          aria-label={`Nilai pilihan ${index + 1}`}
                        />
                      )}
                      <input
                        type="text"
                        value={option.label}
                        onChange={(event) => setOption(index, { label: event.target.value })}
                        className="field-input"
                        placeholder="Label yang dilihat pengguna"
                        aria-label={`Label pilihan ${index + 1}`}
                      />
                      <input
                        type="text"
                        value={option.hint ?? ""}
                        onChange={(event) => setOption(index, { hint: event.target.value })}
                        className="field-input"
                        placeholder="Petunjuk (opsional)"
                        aria-label={`Petunjuk pilihan ${index + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="btn btn-ghost btn-sm"
                        aria-label="Hapus pilihan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                {optionValues && (
                  <p className="mt-1.5 text-[11px] text-ink-soft">
                    Nilai yang tersedia untuk dimensi ini: {optionValues.join(", ")}.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={closeForm} disabled={busy} className="btn btn-ghost">
                Batal
              </button>
              <button type="button" onClick={save} disabled={busy} className="btn btn-primary">
                <Check className="h-4 w-4" aria-hidden="true" />
                {busy ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Konfirmasi hapus */}
      {deleting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-delete-title"
        >
          <div className="card w-full max-w-md p-6">
            <h2 id="quiz-delete-title" className="font-display text-xl font-bold">
              Hapus pertanyaan ini?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              <strong className="text-ink">{deleting.title}</strong> akan dihapus dari kuesioner.
              Riwayat pengguna tetap tersimpan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                disabled={busy}
                className="btn btn-ghost"
              >
                Batal
              </button>
              <button type="button" onClick={confirmDelete} disabled={busy} className="btn btn-danger">
                {busy ? "Memproses..." : "Ya, hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
