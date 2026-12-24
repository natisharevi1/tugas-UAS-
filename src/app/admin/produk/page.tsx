"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Alert from "@/components/Alert";
import AdminProductForm from "@/components/AdminProductForm";
import {
  CATEGORY_LABELS,
  formatRupiah,
  CONCERN_LABELS,
  SKIN_TYPE_LABELS,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

type Notice = { type: "success" | "info" | "error"; text: string } | null;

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
  const [statusFilter, setStatusFilter] = useState<"semua" | "aktif" | "nonaktif">("semua");

  const [reloadKey, setReloadKey] = useState(0);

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
  }, [reloadKey]);

  function reload() {
    setLoading(true);
    setError(null);
    setForbidden(false);
    setReloadKey((key) => key + 1);
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (statusFilter === "aktif" && !product.is_active) return false;
      if (statusFilter === "nonaktif" && product.is_active) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        CATEGORY_LABELS[product.category].toLowerCase().includes(q)
      );
    });
  }, [products, query, statusFilter]);

  const activeCount = products.filter((p) => p.is_active).length;

  async function toggleActive(product: Product) {
    setBusyId(product.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !product.is_active }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        product?: Product;
        error?: string;
      };
      if (!res.ok || !data.product) {
        setNotice({ type: "error", text: data.error ?? "Gagal mengubah status produk." });
        return;
      }
      const updated = data.product;
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setNotice({
        type: "success",
        text: `Produk "${updated.name}" sekarang ${updated.is_active ? "aktif" : "nonaktif"}.`,
      });
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setBusyId(null);
    }
  }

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
        setProducts((prev) => prev.filter((p) => p.id !== target.id));
        setNotice({ type: "success", text: data.message ?? "Produk dihapus permanen." });
      } else {
        setProducts((prev) =>
          prev.map((p) => (p.id === target.id ? { ...p, is_active: false } : p)),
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

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
    setNotice(null);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setFormOpen(true);
    setNotice(null);
  }

  function handleSaved(saved: Product, mode: "created" | "updated") {
    if (mode === "created") {
      setProducts((prev) => [...prev, saved].sort((a, b) => a.id - b.id));
      setNotice({ type: "success", text: `Produk "${saved.name}" berhasil ditambahkan.` });
    } else {
      setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setNotice({ type: "success", text: `Produk "${saved.name}" berhasil diperbarui.` });
    }
    setFormOpen(false);
    setEditing(null);
  }

  if (forbidden) {
    return (
      <div className="page-wrap py-14">
        <div className="mx-auto max-w-md">
          <Alert type="warning">
            Halaman ini hanya untuk admin.{" "}
            <Link href="/login" className="font-semibold underline">
              Masuk sebagai admin
            </Link>{" "}
            atau kembali ke{" "}
            <Link href="/" className="font-semibold underline">
              beranda
            </Link>
            .
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Admin</span>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            Kelola produk
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Tambah, ubah, aktif/nonaktifkan, atau hapus produk katalog.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin" className="btn btn-outline btn-sm">
            ← Dashboard
          </Link>
          <button type="button" onClick={openCreate} className="btn btn-gold btn-sm">
            + Tambah produk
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
          {error}{" "}
          <button type="button" onClick={reload} className="font-semibold underline">
            Coba lagi
          </button>
        </Alert>
      )}

      {/* Panel form tambah/edit */}
      {formOpen && (
        <section className="card mt-5 p-5 sm:p-6" aria-label={editing ? "Ubah produk" : "Tambah produk"}>
          <h2 className="font-display text-xl font-semibold">
            {editing ? `Ubah produk: ${editing.name}` : "Tambah produk baru"}
          </h2>
          <p className="mt-1 mb-4 text-sm text-stone-600">
            Perubahan langsung memengaruhi katalog publik dan hasil rekomendasi AI.
          </p>
          <AdminProductForm
            key={editing ? editing.id : "new"}
            product={editing ?? undefined}
            onSaved={handleSaved}
            onCancel={() => {
              setFormOpen(false);
              setEditing(null);
            }}
          />
        </section>
      )}

      {/* Filter */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["semua", "aktif", "nonaktif"] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
              className="option-pill !px-4 !py-1.5 !text-sm"
            >
              {status === "semua" ? "Semua" : status === "aktif" ? "Aktif" : "Nonaktif"}{" "}
              <span className="text-xs text-stone-500">
                (
                {status === "semua"
                  ? products.length
                  : status === "aktif"
                    ? activeCount
                    : products.length - activeCount}
                )
              </span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama, merek, kategori..."
          aria-label="Cari produk"
          className="field-input sm:max-w-xs"
        />
      </div>

      {/* Tabel produk */}
      <div className="card mt-4 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5" aria-label="Memuat produk">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-600">
            {products.length === 0
              ? "Belum ada produk. Klik \"Tambah produk\" untuk mulai."
              : "Tidak ada produk yang cocok dengan filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-[#fbf6ef] text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produk</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Harga</th>
                  <th className="px-4 py-3 font-semibold">Atribut</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0e6da]">
                {visible.map((product) => (
                  <tr key={product.id} className={product.is_active ? "" : "bg-[#faf7f3] text-stone-500"}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{product.name}</p>
                      <p className="text-xs text-stone-500">
                        #{product.id} · {product.brand}
                      </p>
                    </td>
                    <td className="px-4 py-3">{CATEGORY_LABELS[product.category]}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-[260px] flex-wrap gap-1">
                        {product.skin_types.slice(0, 2).map((skin) => (
                          <span key={skin} className="chip chip-sage !text-[11px]">
                            {SKIN_TYPE_LABELS[skin]}
                          </span>
                        ))}
                        {product.skin_types.length > 2 && (
                          <span className="chip !text-[11px]">+{product.skin_types.length - 2} kulit</span>
                        )}
                        {product.concerns.slice(0, 1).map((concern) => (
                          <span key={concern} className="chip chip-rose !text-[11px]">
                            {CONCERN_LABELS[concern]}
                          </span>
                        ))}
                        {product.concerns.length > 1 && (
                          <span className="chip !text-[11px]">+{product.concerns.length - 1}</span>
                        )}
                        {product.fragrance_free && <span className="chip !text-[11px]">Bebas parfum</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {product.is_active ? (
                        <span className="chip chip-sage">Aktif</span>
                      ) : (
                        <span className="chip">Nonaktif</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="btn btn-outline btn-sm"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => toggleActive(product)}
                          className="btn btn-ghost btn-sm"
                        >
                          {product.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => {
                            setDeleting(product);
                            setNotice(null);
                          }}
                          className="btn btn-danger btn-sm"
                        >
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

      <p className="mt-3 text-xs leading-relaxed text-stone-500">
        Catatan: produk yang sudah pernah direkomendasikan atau dinilai tidak dihapus permanen —
        produk hanya dinonaktifkan agar riwayat pengguna tetap utuh. Produk yang belum pernah
        dipakai akan dihapus permanen.
      </p>

      {/* Dialog konfirmasi hapus */}
      {deleting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="card w-full max-w-md p-6">
            <h2 id="delete-title" className="font-display text-xl font-semibold">
              Hapus produk ini?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              <strong>{deleting.name}</strong> ({deleting.brand}) akan dihapus. Jika produk sudah
              pernah muncul di rekomendasi atau dinilai pengguna, produk hanya dinonaktifkan agar
              riwayat tetap utuh. Jika belum pernah dipakai, produk dihapus permanen.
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
