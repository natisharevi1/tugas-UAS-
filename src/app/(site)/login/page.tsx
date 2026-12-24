"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogIn } from "lucide-react";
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
      router.push(data.user?.role === "admin" ? "/admin" : "/kuesioner");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap grid gap-8 py-10 md:grid-cols-2 md:items-start">
      <div className="mx-auto w-full max-w-md">
        <span className="eyebrow">Masuk</span>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Selamat datang kembali
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Masuk untuk mengisi kuesioner dan melihat riwayat rekomendasimu.
        </p>

        <form onSubmit={handleSubmit} className="card mt-5 space-y-4 p-6" noValidate>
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
              onChange={(event) => setEmail(event.target.value)}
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
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password kamu"
              className="field-input"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="text-center text-sm text-ink-soft">
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-rose-dark underline underline-offset-2">
              Daftar di sini
            </Link>
          </p>
        </form>
      </div>

      <aside className="card mx-auto w-full max-w-md bg-pink-soft p-6">
        <h2 className="font-display text-lg font-bold">Akun demo</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          Coba sistem tanpa mendaftar dengan akun dummy berikut.
        </p>
        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-white p-4 ring-1 ring-line">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-dark">Pengguna</p>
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
          <div className="rounded-xl bg-white p-4 ring-1 ring-line">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-dark">Admin</p>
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
        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Akun demo berisi data dummy dan hanya untuk keperluan prototipe.
        </p>
      </aside>
    </div>
  );
}
