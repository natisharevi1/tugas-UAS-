"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import Alert from "@/components/Alert";
import RuleProductPicker from "@/components/RuleProductPicker";
import {
  CATEGORY_LABELS,
} from "@/lib/labels";
import {
  QUIZ_DIMENSION_LABELS,
  allowedValues,
  canonicalLabel,
} from "@/lib/quiz-config";
import type { Product, RecommendationRule, RuleDimension } from "@/lib/types";

type Notice = { type: "success" | "error" | "info"; text: string } | null;

const RULE_DIMENSIONS: RuleDimension[] = [
  "skin_type",
  "concern",
  "need",
  "sensitivity",
  "texture",
];

/** Nilai yang tidak masuk akal dipakai sebagai pemicu aturan. */
const IGNORED_VALUES = new Set(["none", "any"]);

type RuleDraft = {
  name: string;
  dimension: RuleDimension;
  value: string;
  bonus: number;
  reason: string;
  is_active: boolean;
  product_ids: number[];
};

function optionsFor(dimension: RuleDimension): string[] {
  return (allowedValues(dimension) ?? []).filter((value) => !IGNORED_VALUES.has(value));
}

const EMPTY_DRAFT: RuleDraft = {
  name: "",
  dimension: "skin_type",
  value: "oily",
  bonus: 1,
  reason: "",
  is_active: true,
  product_ids: [],
};

function toDraft(rule: RecommendationRule): RuleDraft {
  return {
    name: rule.name,
    dimension: rule.dimension,
    value: rule.value,
    bonus: rule.bonus,
    reason: rule.reason,
    is_active: rule.is_active,
    product_ids: [...rule.product_ids],
  };
}

function ProductThumb({ product }: { product: Product }) {
  return (
    <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
      {product.image_url ? (
        <Image
          src={product.image_url}
          unoptimized
          alt=""
          fill
          sizes="32px"
          className="object-contain p-0.5"
        />
      ) : (
        <span className="block h-full w-full bg-pink-soft" aria-hidden="true" />
      )}
    </span>
  );
}

export default function AdminRulesPage() {
  const [rules, setRules] = useState<RecommendationRule[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  const [draft, setDraft] = useState<RuleDraft | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<RecommendationRule | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/rules", { cache: "no-store" }),
      fetch("/api/admin/products", { cache: "no-store" }),
    ])
      .then(async ([rulesRes, productsRes]) => {
        if (rulesRes.status === 401 || rulesRes.status === 403) {
          if (active) setForbidden(true);
          return null;
        }
        const rulesBody = (await rulesRes.json().catch(() => ({}))) as {
          rules?: RecommendationRule[];
          error?: string;
        };
        if (!rulesRes.ok) throw new Error(rulesBody.error ?? "Gagal memuat aturan.");
        const productsBody = (await productsRes.json().catch(() => ({}))) as {
          products?: Product[];
        };
        return {
          rules: rulesBody.rules ?? [],
          products: productsBody.products ?? [],
        };
      })
      .then((data) => {
        if (data && active) {
          setRules(data.rules);
          setProducts(data.products);
        }
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat aturan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const productById = new Map(products.map((product) => [product.id, product]));

  function openCreate() {
    setDraft({ ...EMPTY_DRAFT, product_ids: [] });
    setEditingId(null);
    setNotice(null);
  }

  function openEdit(rule: RecommendationRule) {
    setDraft(toDraft(rule));
    setEditingId(rule.id);
    setNotice(null);
  }

  function closeForm() {
    setDraft(null);
    setEditingId(null);
  }

  function setDraftField<K extends keyof RuleDraft>(key: K, value: RuleDraft[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function changeDimension(dimension: RuleDimension) {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            dimension,
            value: optionsFor(dimension)[0] ?? prev.value,
          }
        : prev,
    );
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(
        editingId ? `/api/admin/rules/${editingId}` : "/api/admin/rules",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        rule?: RecommendationRule;
        error?: string;
      };
      if (!res.ok || !data.rule) {
        setNotice({ type: "error", text: data.error ?? "Gagal menyimpan aturan." });
        return;
      }
      const saved = data.rule;
      setRules((prev) =>
        editingId
          ? prev.map((rule) => (rule.id === saved.id ? saved : rule))
          : [...prev, saved],
      );
      setNotice({
        type: "success",
        text: editingId
          ? "Aturan berhasil diperbarui. Hasil kuesioner baru akan memakainya."
          : "Aturan baru ditambahkan. Hasil kuesioner baru akan memakainya.",
      });
      closeForm();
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
      const res = await fetch(`/api/admin/rules/${target.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: "error", text: data.error ?? "Gagal menghapus aturan." });
        setDeleting(null);
        return;
      }
      setRules((prev) => prev.filter((rule) => rule.id !== target.id));
      setNotice({ type: "success", text: "Aturan rekomendasi dihapus." });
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

  const valueOptions = draft ? optionsFor(draft.dimension) : [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Aturan Rekomendasi</span>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Aturan prioritas produk
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">
            Tentukan produk Emina yang diprioritaskan saat pengguna memilih jawaban tertentu.
            Aturan ini dipakai saat pengguna mengisi kuesioner baru.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Tambah aturan
        </button>
      </div>

      <div className="mt-4 rounded-xl bg-lavender-soft p-4 text-xs leading-relaxed text-[#5b4a86]">
        <p className="font-display text-sm font-bold">Cara kerja aturan</p>
        <ul className="mt-1 list-disc space-y-1 pl-4">
          <li>Aturan hanya <strong>menambah skor</strong> produk yang dipilih admin.</li>
          <li>
            Aturan tidak bisa meloloskan produk yang tidak cocok dengan jenis kulit pengguna.
          </li>
          <li>Total bonus semua aturan dibatasi 6 poin per produk agar tidak mendominasi.</li>
          <li>Alasan yang kamu tulis akan tampil di kartu hasil rekomendasi pengguna.</li>
        </ul>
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

      {loading ? (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card p-5">
              <div className="skeleton h-5 w-56" />
              <div className="skeleton mt-3 h-4 w-full" />
              <div className="skeleton mt-2 h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : rules.length === 0 ? (
        <div className="card mt-4 p-8 text-center">
          <SlidersHorizontal className="mx-auto h-8 w-8 text-rose/60" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold">Belum ada aturan</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Rekomendasi tetap berjalan memakai jawaban kuesioner. Tambahkan aturan bila ingin
            memprioritaskan produk tertentu.
          </p>
          <button type="button" onClick={openCreate} className="btn btn-primary btn-sm mt-4">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Tambah aturan pertama
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {rules.map((rule) => {
            const related = rule.product_ids
              .map((id) => productById.get(id))
              .filter((product): product is Product => Boolean(product));
            return (
              <article key={rule.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={rule.is_active ? "chip chip-rose" : "chip"}>
                        {rule.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                      <span className="chip chip-lavender">
                        {QUIZ_DIMENSION_LABELS[rule.dimension]}
                      </span>
                      <span className="chip">
                        Nilai: {canonicalLabel(rule.dimension, rule.value)}
                      </span>
                      <span className="chip chip-rose">Bonus +{rule.bonus}</span>
                    </div>
                    <h2 className="mt-2 font-display text-base font-bold">{rule.name}</h2>
                    {rule.reason ? (
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        “{rule.reason}”
                      </p>
                    ) : (
                      <p className="mt-1 text-xs italic text-ink-soft">
                        Belum ada alasan tertulis untuk pengguna.
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(rule)}
                      className="btn btn-outline btn-sm"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(rule)}
                      className="btn btn-danger btn-sm"
                      aria-label={`Hapus aturan ${rule.name}`}
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <details className="mt-3 border-t border-line pt-2.5">
                  <summary className="cursor-pointer text-xs font-semibold text-rose-dark">
                    Produk terkait ({related.length})
                  </summary>
                  {related.length === 0 ? (
                    <p className="mt-2 text-xs text-ink-soft">
                      Produk pada aturan ini tidak ditemukan di katalog.
                    </p>
                  ) : (
                    <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {related.map((product) => (
                        <li
                          key={product.id}
                          className="flex items-center gap-2 rounded-lg bg-bg px-2 py-1.5"
                        >
                          <ProductThumb product={product} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium text-ink">
                              {product.name}
                            </span>
                            <span className="block text-[10px] text-ink-soft">
                              {CATEGORY_LABELS[product.category]}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-ink-soft">
        Aturan berbeda dengan pertanyaan kuesioner. Pertanyaan mengatur bobot jawaban, sedangkan
        aturan menambah bonus pada produk tertentu.{" "}
        <Link href="/admin/kuesioner" className="font-semibold text-rose-dark underline">
          Kelola pertanyaan kuesioner
        </Link>
        .
      </p>

      {/* Modal tambah/ubah aturan */}
      {draft && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rule-form-title"
        >
          <div className="card my-6 w-full max-w-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="rule-form-title" className="font-display text-xl font-bold">
                  {editingId ? "Ubah aturan" : "Tambah aturan"}
                </h2>
                <p className="mt-0.5 text-sm text-ink-soft">
                  Pilih jawaban pemicu dan produk yang ingin diprioritaskan.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="btn btn-ghost btn-sm"
                aria-label="Tutup form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="rule-name" className="field-label">
                  Nama aturan
                </label>
                <input
                  id="rule-name"
                  type="text"
                  value={draft.name}
                  onChange={(event) => setDraftField("name", event.target.value)}
                  className="field-input"
                  placeholder="Contoh: Jerawat: prioritaskan perawatan jerawat"
                  maxLength={120}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="rule-dimension" className="field-label">
                    Pemicu dari jawaban
                  </label>
                  <select
                    id="rule-dimension"
                    value={draft.dimension}
                    onChange={(event) => changeDimension(event.target.value as RuleDimension)}
                    className="field-input"
                  >
                    {RULE_DIMENSIONS.map((dimension) => (
                      <option key={dimension} value={dimension}>
                        {QUIZ_DIMENSION_LABELS[dimension]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rule-value" className="field-label">
                    Nilai jawaban
                  </label>
                  <select
                    id="rule-value"
                    value={draft.value}
                    onChange={(event) => setDraftField("value", event.target.value)}
                    className="field-input"
                  >
                    {valueOptions.map((value) => (
                      <option key={value} value={value}>
                        {canonicalLabel(draft.dimension, value)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rule-bonus" className="field-label">
                    Bonus skor (0–5)
                  </label>
                  <input
                    id="rule-bonus"
                    type="number"
                    min={0}
                    max={5}
                    step={0.5}
                    value={draft.bonus}
                    onChange={(event) => setDraftField("bonus", Number(event.target.value))}
                    className="field-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rule-reason" className="field-label">
                  Alasan untuk pengguna (boleh kosong)
                </label>
                <textarea
                  id="rule-reason"
                  value={draft.reason}
                  onChange={(event) => setDraftField("reason", event.target.value)}
                  className="field-input min-h-[70px] resize-y"
                  placeholder="Contoh: Dipilih karena kamu memilih jerawat sebagai permasalahan kulit."
                  maxLength={200}
                />
                <p className="mt-1 text-[11px] text-ink-soft">
                  Tulis kalimat sederhana. Hindari klaim menyembuhkan atau diagnosis medis.
                </p>
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={draft.is_active}
                  onChange={(event) => setDraftField("is_active", event.target.checked)}
                  className="h-4 w-4 accent-[#e97b9d]"
                />
                Aturan aktif
              </label>

              <div>
                <p className="field-label">Produk yang diprioritaskan</p>
                <RuleProductPicker
                  products={products}
                  selectedIds={draft.product_ids}
                  onChange={(ids) => setDraftField("product_ids", ids)}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={closeForm} disabled={busy} className="btn btn-ghost">
                Batal
              </button>
              <button type="button" onClick={save} disabled={busy} className="btn btn-primary">
                <Check className="h-4 w-4" aria-hidden="true" />
                {busy ? "Menyimpan..." : "Simpan aturan"}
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
          aria-labelledby="rule-delete-title"
        >
          <div className="card w-full max-w-md p-6">
            <h2 id="rule-delete-title" className="font-display text-xl font-bold">
              Hapus aturan ini?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              <strong className="text-ink">{deleting.name}</strong> akan dihapus. Hasil
              rekomendasi pengguna yang sudah tersimpan tidak berubah.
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
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busy}
                className="btn btn-danger"
              >
                {busy ? "Memproses..." : "Ya, hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
