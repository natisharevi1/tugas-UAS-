"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Alert from "@/components/Alert";
import type { User } from "@/lib/types";

const DEMO_ACCOUNTS = [
  {
    role: "Pengguna",
    email: "user@skinmatch.demo",
    password: "user1234",
    hint: "Isi kuesioner",
  },
  {
    role: "Admin",
    email: "admin@skinmatch.demo",
    password: "admin1234",
    hint: "Kelola katalog",
  },
] as const;

const PERKS = [
  "Kuesioner singkat 4 langkah",
  "Rekomendasi dari produk Emina asli",
  "Riwayat hasil tersimpan rapi",
] as const;

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [filledDemo, setFilledDemo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Email wajib diisi.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Format email belum benar, contoh: nama@contoh.com.";
    if (!password) next.password = "Password wajib diisi.";
    setFieldErrors(next);

    if (next.email) emailRef.current?.focus();
    else if (next.password) passwordRef.current?.focus();

    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setFilledDemo(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; user?: User };
      if (!res.ok) {
        setError(data.error ?? "Email atau password belum cocok. Coba lagi.");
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

  function fillDemo(account: (typeof DEMO_ACCOUNTS)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    setError(null);
    setFilledDemo(account.role);
    passwordRef.current?.focus();
  }

  return (
    <section className="auth-canvas">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:min-h-[calc(100vh-64px)] lg:grid-cols-[1.04fr_0.96fr] lg:items-stretch lg:gap-10 lg:py-12">
        {/* Panel kiri: cerita merek */}
        <aside className="auth-stage relative hidden overflow-hidden rounded-[28px] p-9 lg:flex lg:flex-col lg:justify-between">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-ink">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Emina × SkinMatch
            </span>

            <h2 className="mt-6 max-w-[23rem] font-display text-[1.95rem] font-bold leading-[1.14] tracking-tight">
              Kulitmu unik.
              <br />
              Rekomendasinya juga.
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              Masuk untuk menyimpan hasil kuesioner dan melihat produk Emina yang paling cocok
              dengan jenis kulitmu.
            </p>
          </div>

          {/* Kolase produk */}
          <div className="relative z-10 my-8 h-56">
            <div className="absolute -left-2 top-2 h-40 w-40 rounded-full bg-white/45 blur-2xl" />
            <div className="absolute left-2 top-4 w-[190px] rotate-[-6deg] rounded-2xl border border-white bg-white/95 p-3 shadow-[0_20px_40px_-30px_rgba(142,63,89,0.8)]">
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-pink-soft">
                <Image
                  src="/products/water-calming.png"
                  alt="Emina Water Calming Gel"
                  fill
                  sizes="190px"
                  className="object-contain p-2 mix-blend-multiply"
                />
              </div>
              <p className="mt-2 truncate text-xs font-semibold">Water Calming Gel</p>
              <p className="text-[11px] text-ink-soft">Pelembap · Rp42.000</p>
            </div>

            <div className="absolute bottom-2 left-[196px] flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white px-3 py-1.5 shadow-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pink text-rose-ink">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold">92% cocok</span>
            </div>

            <div className="absolute right-0 top-6 w-[132px] rotate-[5deg] rounded-2xl border border-white bg-white/95 p-2.5 shadow-[0_18px_36px_-28px_rgba(142,63,89,0.7)]">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-lavender-soft">
                <Image
                  src="/products/cleanser-niacinamide.png"
                  alt="Emina Bright Stuff Niacinamide Cleanser"
                  fill
                  sizes="132px"
                  className="object-contain p-2 mix-blend-multiply"
                />
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <ul className="space-y-2">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-2 text-sm text-ink">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/80 text-rose-dark">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-soft">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Hasil rekomendasi bersifat panduan, bukan diagnosis medis. Data katalog adalah data
              dummy prototipe.
            </p>
          </div>
        </aside>

        {/* Panel kanan: formulir */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-[420px]">
            <div className="mb-5 lg:hidden">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-dark">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Emina × SkinMatch
              </span>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight">
                Masuk ke akunmu
              </h1>
              <p className="mt-1 text-sm text-ink-soft">
                Simpan hasil kuesioner dan lihat rekomendasi produk Emina untukmu.
              </p>
            </div>

            <div className="auth-card">
              <div className="hidden lg:block">
                <span className="eyebrow">
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Masuk
                </span>
                <h1 className="mt-1.5 font-display text-[1.7rem] font-bold tracking-tight">
                  Masuk ke akunmu
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Lanjutkan kuesioner dan buka riwayat rekomendasimu.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {error && <Alert type="error">{error}</Alert>}

                <div>
                  <label htmlFor="email" className="field-label">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                      aria-hidden="true"
                    />
                    <input
                      ref={emailRef}
                      id="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="nama@contoh.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "email-error" : undefined}
                      className="field-input pl-9"
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="email-error" className="mt-1 text-xs font-medium text-rose-dark">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="field-label">
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                      aria-hidden="true"
                    />
                    <input
                      ref={passwordRef}
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (fieldErrors.password)
                          setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Password kamu"
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? "password-error" : undefined}
                      className="field-input pl-9 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                      aria-pressed={showPassword}
                      className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-pink-soft hover:text-rose-dark"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="password-error" className="mt-1 text-xs font-medium text-rose-dark">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary btn-luxe w-full justify-center"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                  )}
                  {loading ? "Memeriksa akun..." : "Masuk"}
                  {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </button>

                <div className="flex items-center gap-3 pt-1">
                  <span className="h-px flex-1 bg-line" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                    Akun demo
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      key={account.email}
                      type="button"
                      onClick={() => fillDemo(account)}
                      className="auth-demo"
                      aria-pressed={filledDemo === account.role}
                    >
                      <span className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-rose-dark">
                          {account.role}
                        </span>
                        {filledDemo === account.role && (
                          <Check className="h-3 w-3 text-rose-dark" aria-hidden="true" />
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-ink-soft">
                        {account.hint}
                      </span>
                    </button>
                  ))}
                </div>
                {filledDemo && (
                  <p className="text-center text-[11px] text-ink-soft" role="status">
                    Akun demo {filledDemo.toLowerCase()} terisi. Tekan Masuk untuk melanjutkan.
                  </p>
                )}

                <p className="text-center text-sm text-ink-soft">
                  Belum punya akun?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-rose-dark underline underline-offset-2 hover:text-rose-ink"
                  >
                    Daftar gratis
                  </Link>
                </p>
              </form>
            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-soft">
              Dengan masuk, kamu menggunakan data dummy prototipe akademik. Tidak ada transaksi
              atau pembayaran.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
