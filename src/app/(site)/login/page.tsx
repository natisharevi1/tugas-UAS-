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
  "Kuesioner singkat 5 langkah",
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
    <section className="border-b border-ink/15 bg-cream">
      <div className="page-wrap grid gap-10 py-10 lg:min-h-[calc(100vh-64px)] lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch lg:gap-14 lg:py-10">
        {/* Panel kiri: editorial merek */}
        <aside className="hidden lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="kicker">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Emina × SkinMatch
              </span>
              <span className="h-px w-10 bg-ink/30" aria-hidden="true" />
              <span className="kicker !text-ink-soft">Edisi Masuk</span>
            </div>

            <h1 className="mt-4 max-w-[30rem] font-display text-[2.35rem] leading-[0.94] tracking-tight xl:text-[2.9rem]">
              Kulitmu unik.
              <br />
              <span className="display-italic text-persimmon">Rekomendasinya</span> juga.
            </h1>

            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-ink-soft">
              Masuk untuk menyimpan hasil kuesioner dan membuka produk Emina yang paling cocok
              dengan jenis kulitmu.
            </p>

            {/* Packshot dalam bingkai warna */}
            <div className="relative mb-5 mt-6 max-w-[17.5rem]">
              <div className="border border-ink/25 bg-pink p-3">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
                  <Image
                    src="/products/water-calming.png"
                    alt="Emina Water Calming Gel"
                    fill
                    sizes="280px"
                    className="object-contain p-4"
                  />
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-3 border-t border-ink/25 pt-2.5">
                  <p className="truncate text-[11px] font-semibold uppercase tracking-[0.12em]">
                    Water Calming Gel
                  </p>
                  <span className="kicker shrink-0 whitespace-nowrap !text-[0.55rem] !text-ink-soft">
                    Pelembap
                  </span>
                </div>
              </div>

              <div className="sticker absolute -left-5 -top-4">5 pertanyaan · 3 produk</div>

              <div className="absolute bottom-10 -right-4 w-[8.5rem] rotate-[4deg] border border-ink/25 bg-white p-2 shadow-[4px_4px_0_#342c35]">
                <div className="relative aspect-square w-full overflow-hidden bg-lavender-soft">
                  <Image
                    src="/products/cleanser-niacinamide.png"
                    alt="Emina Bright Stuff Niacinamide Cleanser"
                    fill
                    sizes="136px"
                    className="object-contain p-2"
                  />
                </div>
                <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-[0.1em]">
                  Bright Stuff
                </p>
              </div>
            </div>
          </div>

          <div className="pt-5">
            <ul className="border-t border-ink/20">
              {PERKS.map((perk, index) => (
                <li
                  key={perk}
                  className="flex items-center gap-3 border-b border-ink/15 py-2 text-sm text-ink"
                >
                  <span className="font-display text-sm leading-none text-ink/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Check className="h-4 w-4 shrink-0 text-persimmon" aria-hidden="true" />
                  {perk}
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-soft">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Hasil rekomendasi bersifat panduan, bukan diagnosis medis. Data katalog adalah data
              dummy prototipe.
            </p>
          </div>
        </aside>

        {/* Panel kanan: formulir */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-[440px]">
            <div className="mb-4 flex items-center gap-3 lg:hidden">
              <span className="kicker">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Emina × SkinMatch
              </span>
              <span className="h-px flex-1 bg-ink/25" aria-hidden="true" />
            </div>

            <div className="border border-ink/25 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-ink/20 bg-paper px-5 py-2.5">
                <span className="kicker">
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Masuk
                </span>
                <span className="kicker !text-[0.55rem] !text-ink-soft">Akun pengguna</span>
              </div>

              <div className="p-5 sm:p-7">
                <h1 className="font-display text-[1.85rem] leading-tight tracking-tight">
                  Masuk ke akunmu
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Lanjutkan kuesioner dan buka riwayat rekomendasimu.
                </p>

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
                          if (fieldErrors.email)
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="nama@contoh.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "email-error" : undefined}
                        className="field-input !rounded-none !border-ink/25 pl-9"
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
                        className="field-input !rounded-none !border-ink/25 pl-9 pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                        aria-pressed={showPassword}
                        className="absolute right-0 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-ink-soft transition-colors hover:bg-paper hover:text-ink"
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
                    className="btn btn-primary w-full justify-center"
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
                    <span className="h-px flex-1 bg-ink/15" />
                    <span className="kicker !text-[0.55rem] !text-ink-soft">Akun demo</span>
                    <span className="h-px flex-1 bg-ink/15" />
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {DEMO_ACCOUNTS.map((account) => (
                      <button
                        key={account.email}
                        type="button"
                        onClick={() => fillDemo(account)}
                        aria-pressed={filledDemo === account.role}
                        className={`border p-2.5 text-left transition-colors ${
                          filledDemo === account.role
                            ? "border-ink bg-butter-soft"
                            : "border-ink/25 bg-white hover:border-ink"
                        }`}
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span className="kicker !text-[0.55rem]">{account.role}</span>
                          {filledDemo === account.role && (
                            <Check className="h-3 w-3" aria-hidden="true" />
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
                    <Link href="/register" className="link-editorial text-ink">
                      Daftar gratis
                    </Link>
                  </p>
                </form>
              </div>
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
