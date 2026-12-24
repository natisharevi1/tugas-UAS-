"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, UserPlus } from "lucide-react";
import Alert from "@/components/Alert";

const STEPS = [
  "Isi kuesioner singkat tentang kulit dan kebutuhanmu.",
  "Lihat 3 produk Emina yang paling sesuai beserta alasannya.",
  "Simpan hasil dan buka lagi kapan saja di riwayat.",
];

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

    if (name.trim().length < 2) return setError("Nama minimal 2 karakter.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError("Format email tidak valid.");
    }
    if (password.length < 8) return setError("Password minimal 8 karakter.");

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
      router.push("/kuesioner");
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
        <span className="eyebrow">Daftar</span>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Buat akun SkinMatch
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Cukup nama, email, dan password. Setelah mendaftar kamu langsung bisa mengisi kuesioner.
        </p>

        <form onSubmit={handleSubmit} className="card mt-5 space-y-4 p-6" noValidate>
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
              onChange={(event) => setName(event.target.value)}
              placeholder="Nama kamu"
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
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              className="field-input"
            />
            <p className="mt-1 text-xs text-ink-soft">Minimal 8 karakter, maksimal 72 karakter.</p>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {loading ? "Memproses..." : "Daftar & mulai"}
          </button>

          <p className="text-center text-sm text-ink-soft">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-rose-dark underline underline-offset-2">
              Masuk di sini
            </Link>
          </p>
        </form>
      </div>

      <aside className="card mx-auto w-full max-w-md overflow-hidden">
        <div className="bg-lavender-soft p-6">
          <p className="eyebrow">Setelah mendaftar</p>
          <h2 className="mt-1.5 font-display text-xl font-bold leading-snug">
            Tiga rekomendasi dalam satu kali isi
          </h2>
        </div>
        <div className="p-6">
          <ul className="space-y-3.5 text-sm leading-relaxed text-ink">
            {STEPS.map((text) => (
              <li key={text} className="flex gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink text-rose-dark">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-xl bg-pink-soft p-3 text-xs leading-relaxed text-ink-soft">
            Data katalog bersifat dummy. Hasil rekomendasi adalah panduan, bukan diagnosis medis.
          </p>
        </div>
      </aside>
    </div>
  );
}
