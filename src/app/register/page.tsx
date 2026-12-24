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
      <div className="mx-auto grid w-full max-w-4xl gap-8 md:grid-cols-[1fr_0.85fr] md:items-start">
        <div>
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Daftar
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
          Buat akun SkinMatch
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Cukup nama, email, dan password. Setelah mendaftar Anda langsung masuk dan bisa mengisi
          kuesioner.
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

        <aside className="relative overflow-hidden rounded-[1.4rem] bg-gradient-to-br from-[#241e19] via-[#1c1713] to-[#2a211a] p-6 text-white shadow-[0_36px_70px_-58px_rgba(23,19,15,1)]">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(circle,#c99a54,transparent 70%)" }}
            aria-hidden="true"
          />
          <div className="relative">
            <p className="eyebrow !text-[#e9c98f]">Setelah mendaftar</p>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-snug">
              Tiga rekomendasi dalam satu kali isi
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-stone-300">
              {[
                "Isi 7 pertanyaan tentang kulit, keluhan, dan budget Anda.",
                "AI menyaring produk yang aman lalu menghitung skor kemiripan.",
                "Lihat alasan tiap produk, beri rating, dan simpan riwayat.",
              ].map((text) => (
                <li key={text} className="flex gap-2.5">
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e9c98f]/15 text-[11px] font-bold text-[#e9c98f]"
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-white/10 bg-white/[0.06] p-3 text-[11px] leading-relaxed text-stone-400">
              Semua produk dalam katalog adalah data dummy. Hasil bersifat informatif, bukan
              diagnosis medis.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
