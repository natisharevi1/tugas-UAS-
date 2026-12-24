"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@/components/Alert";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Format email tidak valid.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mendaftar. Coba lagi.");
        return;
      }
      router.push("/quiz");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap py-12">
      <div className="mx-auto w-full max-w-md">
        <span className="eyebrow">Daftar</span>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
          Buat akun SkinMatch
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Cukup nama, email, dan password. Setelah mendaftar Anda langsung masuk dan bisa mengisi
          kuesioner.
        </p>

        <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6" noValidate>
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label htmlFor="name" className="field-label">
              Nama lengkap
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Anda"
              className="field-input"
            />
          </div>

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
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="field-input"
            />
            <p className="mt-1 text-xs text-stone-500">Minimal 8 karakter, maksimal 72 karakter.</p>
          </div>

          <button type="submit" disabled={loading} className="btn btn-gold w-full">
            {loading ? "Memproses..." : "Daftar & mulai"}
          </button>

          <p className="text-center text-sm text-stone-600">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-gold-dark underline underline-offset-2">
              Masuk di sini
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
