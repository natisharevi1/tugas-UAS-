"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ImageIcon, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Alert from "@/components/Alert";
import AdminProductForm from "@/components/AdminProductForm";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  SKIN_TYPES,
  SKIN_TYPE_LABELS,
  formatRupiah,
  type Category,
  type SkinType,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

type Notice = { type: "success" | "info" | "error"; text: string } | null;
type StatusFilter = "semua" | "aktif" | "nonaktif";

export default function AdminProdukPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"semua" | Category>("semua");
  const [skin, setSkin] = useState<"semua" | SkinType>("semua");
  const [status, setStatus] = useState<StatusFilter>("semua");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products", { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as {
          products?: Product[];
          error?: string;
        };
        if (res.status === 401 || res.status === 403) {
          if (active) setForbidden(true);
          return null;
        }
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat produk.");
        return body.products ?? [];
      })
      .then((list) => {
        if (list && active) setProducts(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat produk.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (status === "aktif" && !product.is_active) return false;
      if (status === "nonaktif" && product.is_active) return false;
      if (category !== "semua" && product.category !== category) return false;
      if (skin !== "semua" && !product.skin_types.includes(skin)) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        CATEGORY_LABELS[product.category].toLowerCase().includes(q)
      );
    });
  }, [products, query, category, skin, status]);

  async function confirmDelete() {
    if (!deleting) return;
    const target = deleting;
    setBusyId(target.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/products/${target.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: "deleted" | "deactivated";
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setNotice({ type: "error", text: data.error ?? "Gagal menghapus produk." });
        setDeleting(null);
        return;
      }
      if (data.mode === "deleted") {
        setProducts((prev) => prev.filter((item) => item.id !== target.id));
        setNotice({ type: "success", text: data.message ?? "Produk dihapus permanen." });
      } else {
        setProducts((prev) =>
          prev.map((item) => (item.id === target.id ? { ...item, is_active: false } : item)),
        );
        setNotice({ type: "info", text: data.message ?? "Produk dinonaktifkan." });
      }
      setDeleting(null);
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setBusyId(null);
    }
  }

  function handleSaved(saved: Product, mode: "created" | "updated") {
    if (mode === "created") {
      setProducts((prev) => [...prev, saved].sort((a, b) => a.id - b.id));
      setNotice({ type: "success", text: `Produk "${saved.name}" ditambahkan.` });
    } else {
      setProducts((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      setNotice({ type: "success", text: `Produk "${saved.name}" diperbarui.` });
    }
    setFormOpen(false);
    setEditing(null);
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

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Kelola Produk</span>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Daftar produk
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Tambah, ubah, atau hapus produk yang tampil di katalog.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
            setNotice(null);
          }}
          className="btn btn-primary btn-sm"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Tambah produk
        </button>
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

      {/* Filter */}
      <div className="card mt-4 p-4">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative">
            <span className="sr-only">Cari produk</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama produk..."
              className="field-input pl-9"
            />
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as "semua" | Category)}
            className="field-input"
            aria-label="Filter kategori"
          >
            <option value="semua">Semua kategori</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {CATEGORY_LABELS[item]}
              </option>
            ))}
          </select>
          <select
            value={skin}
            onChange={(event) => setSkin(event.target.value as "semua" | SkinType)}
            className="field-input"
            aria-label="Filter jenis kulit"
          >
            <option value="semua">Semua jenis kulit</option>
            {SKIN_TYPES.map((item) => (
              <option key={item} value={item}>
                {SKIN_TYPE_LABELS[item]}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className="field-input"
            aria-label="Filter status"
          >
            <option value="semua">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      {/* Tabel */}
      <div className="card mt-4 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-soft">
            {products.length === 0
              ? "Belum ada produk. Klik “Tambah produk” untuk mulai."
              : "Tidak ada produk yang cocok dengan filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-pink-soft text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produk</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Jenis kulit</th>
                  <th className="px-4 py-3 font-semibold">Harga</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((product) => (
                  <tr key={product.id} className={product.is_active ? "" : "bg-[#fcfafb] text-ink-soft"}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-white">
                          {product.image_url ? (
                            <Image
                              src={product.image_url}
                              unoptimized
                              alt=""
                              fill
                              sizes="40px"
                              className="object-contain p-0.5"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-rose/50">
                              <ImageIcon className="h-4 w-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-semibold text-ink">
                            {product.name}
                          </p>
                          <p className="text-xs text-ink-soft">#{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{CATEGORY_LABELS[product.category]}</td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-[190px] flex-wrap gap-1">
                        {product.skin_types.slice(0, 2).map((item) => (
                          <span key={item} className="chip chip-lavender !text-[10px]">
                            {SKIN_TYPE_LABELS[item]}
                          </span>
                        ))}
                        {product.skin_types.length > 2 && (
                          <span className="chip !text-[10px]">
                            +{product.skin_types.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      {product.is_active ? (
                        <span className="chip chip-rose">Aktif</span>
                      ) : (
                        <span className="chip">Nonaktif</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(product);
                            setFormOpen(true);
                            setNotice(null);
                          }}
                          className="btn btn-outline btn-sm"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          Ubah
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => setDeleting(product)}
                          className="btn btn-danger btn-sm"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Hapus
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
        Produk yang sudah pernah direkomendasikan tidak dihapus permanen, melainkan dinonaktifkan
        agar riwayat pengguna tetap utuh.
      </p>

      {/* Modal form */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
        >
          <div className="card my-6 w-full max-w-3xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="product-form-title" className="font-display text-xl font-bold">
                  {editing ? "Ubah produk" : "Tambah produk baru"}
                </h2>
                <p className="mt-0.5 text-sm text-ink-soft">
                  Perubahan langsung memengaruhi katalog dan rekomendasi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditing(null);
                }}
                className="btn btn-ghost btn-sm"
                aria-label="Tutup form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">
              <AdminProductForm
                key={editing ? editing.id : "new"}
                product={editing ?? undefined}
                onSaved={handleSaved}
                onCancel={() => {
                  setFormOpen(false);
                  setEditing(null);
                }}
              />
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
          aria-labelledby="delete-title"
        >
          <div className="card w-full max-w-md p-6">
            <h2 id="delete-title" className="font-display text-xl font-bold">
              Hapus produk ini?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              <strong className="text-ink">{deleting.name}</strong> akan dihapus. Jika produk sudah
              pernah muncul di rekomendasi, produk hanya dinonaktifkan agar riwayat tetap utuh.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                disabled={busyId === deleting.id}
                className="btn btn-ghost"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busyId === deleting.id}
                className="btn btn-danger"
              >
                {busyId === deleting.id ? "Memproses..." : "Ya, lanjutkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
