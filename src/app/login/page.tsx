"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@/components/Alert";
import type { User } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; user?: User };
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk. Coba lagi.");
        return;
      }
      // Admin diarahkan ke dashboard (admin tidak mengisi kuesioner).
      router.push(data.user?.role === "admin" ? "/admin" : "/quiz");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap grid gap-8 py-12 md:grid-cols-[1fr_1fr] md:items-start">
      <div className="mx-auto w-full max-w-md">
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Masuk
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
          Selamat datang kembali
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Masuk untuk mengisi kuesioner, melihat riwayat, dan menilai rekomendasi.
        </p>

        <form
          onSubmit={handleSubmit}
          className="card relative mt-6 space-y-4 overflow-hidden p-6"
          noValidate
        >
          <span
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#d9b479] via-[#e9c98f] to-[#c97d86]"
            aria-hidden="true"
          />
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="password" className="field-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password Anda"
              className="field-input"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-gold w-full">
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="text-center text-sm text-stone-600">
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-gold-dark underline underline-offset-2">
              Daftar di sini
            </Link>
          </p>
        </form>
      </div>

      <aside className="card overflow-hidden bg-gradient-to-br from-[#fdf8f1] to-[#f6ead9] p-6">
        <h2 className="font-display text-xl font-semibold">Akun demo</h2>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">
          Untuk mencoba sistem tanpa mendaftar, gunakan akun dummy berikut:
        </p>
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-[#eadfd2] bg-white p-4 transition hover:border-[#dcc3a0] hover:shadow-[0_14px_28px_-26px_rgba(92,62,30,0.6)]">
            <p className="text-xs font-semibold uppercase tracking-wide text-gold-dark">Pengguna</p>
            <p className="mt-1 font-mono text-sm">user@skinmatch.demo</p>
            <p className="font-mono text-sm">user1234</p>
            <button
              type="button"
              className="btn btn-outline btn-sm mt-3"
              onClick={() => {
                setEmail("user@skinmatch.demo");
                setPassword("user1234");
              }}
            >
              Isi otomatis
            </button>
          </div>
          <div className="rounded-2xl border border-[#eadfd2] bg-white p-4 transition hover:border-[#dcc3a0] hover:shadow-[0_14px_28px_-26px_rgba(92,62,30,0.6)]">
            <p className="text-xs font-semibold uppercase tracking-wide text-gold-dark">Admin</p>
            <p className="mt-1 font-mono text-sm">admin@skinmatch.demo</p>
            <p className="font-mono text-sm">admin1234</p>
            <button
              type="button"
              className="btn btn-outline btn-sm mt-3"
              onClick={() => {
                setEmail("admin@skinmatch.demo");
                setPassword("admin1234");
              }}
            >
              Isi otomatis
            </button>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-stone-500">
          Akun demo dibuat oleh skrip seed dengan password dummy yang di-hash menggunakan bcrypt.
        </p>
      </aside>
    </div>
  );
}
