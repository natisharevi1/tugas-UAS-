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
  History,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import Alert from "@/components/Alert";

const JOURNEY = [
  {
    title: "Kenali kulitmu",
    text: "Jawab 5 pertanyaan singkat tentang jenis kulit, keluhan, dan kebutuhan.",
  },
  {
    title: "Lihat hasilnya",
    text: "Dapatkan 3 produk Emina beserta alasan kecocokannya.",
  },
  {
    title: "Simpan riwayat",
    text: "Buka lagi hasil kuesionermu kapan pun tanpa mengulang.",
  },
] as const;

function passwordStrength(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 10 && /[a-zA-Z]/.test(password) && /\d/.test(password)) score += 1;
  if (password.length >= 12 && /[^a-zA-Z0-9]/.test(password)) score += 1;
  return score;
}

const STRENGTH_LABEL = ["Minimal 8 karakter", "Cukup kuat", "Kuat", "Sangat kuat"] as const;

export default function RegisterPage() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);

  function validate() {
    const next: { name?: string; email?: string; password?: string } = {};
    if (name.trim().length < 2) next.name = "Nama minimal 2 karakter.";
    if (!email.trim()) next.email = "Email wajib diisi.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Format email belum benar, contoh: nama@contoh.com.";
    if (password.length < 8) next.password = "Password minimal 8 karakter.";
    else if (password.length > 72) next.password = "Password maksimal 72 karakter.";
    setFieldErrors(next);

    if (next.name) nameRef.current?.focus();
    else if (next.email) emailRef.current?.focus();
    else if (next.password) passwordRef.current?.focus();

    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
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
    <section className="border-b border-ink/15 bg-cream">
      <div className="page-wrap grid gap-10 py-10 lg:min-h-[calc(100vh-64px)] lg:grid-cols-[0.98fr_1.02fr] lg:items-stretch lg:gap-14 lg:py-14">
        {/* Panel formulir */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-[460px] lg:mx-auto">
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
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Daftar
                </span>
                <span className="kicker !text-[0.55rem] !text-ink-soft">Akun baru</span>
              </div>

              <div className="p-5 sm:p-7">
                <h1 className="font-display text-[1.85rem] leading-tight tracking-tight">
                  Buat akun SkinMatch
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Gratis, tanpa checkout. Langsung mulai kuesioner setelah mendaftar.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                  {error && <Alert type="error">{error}</Alert>}

                  <div>
                    <label htmlFor="name" className="field-label">
                      Nama lengkap
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                        aria-hidden="true"
                      />
                      <input
                        ref={nameRef}
                        id="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          if (fieldErrors.name)
                            setFieldErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Nama kamu"
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? "name-error" : undefined}
                        className="field-input !rounded-none !border-ink/25 pl-9"
                      />
                    </div>
                    {fieldErrors.name && (
                      <p id="name-error" className="mt-1 text-xs font-medium text-rose-dark">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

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
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          if (fieldErrors.password)
                            setFieldErrors((prev) => ({ ...prev, password: undefined }));
                        }}
                        placeholder="Minimal 8 karakter"
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={
                          fieldErrors.password ? "password-error" : "password-strength"
                        }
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
                    {fieldErrors.password ? (
                      <p id="password-error" className="mt-1 text-xs font-medium text-rose-dark">
                        {fieldErrors.password}
                      </p>
                    ) : (
                      <div id="password-strength" className="mt-2 flex items-center gap-2">
                        <span className="flex flex-1 gap-1" aria-hidden="true">
                          {[1, 2, 3].map((bar) => (
                            <span
                              key={bar}
                              className={`h-1 flex-1 transition-colors ${
                                strength >= bar
                                  ? strength >= 3
                                    ? "bg-persimmon"
                                    : "bg-butter"
                                  : "bg-ink/15"
                              }`}
                            />
                          ))}
                        </span>
                        <span className="shrink-0 text-[11px] text-ink-soft">
                          {STRENGTH_LABEL[strength]}
                        </span>
                      </div>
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
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                    )}
                    {loading ? "Membuat akun..." : "Daftar & mulai"}
                    {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </button>

                  <p className="text-center text-sm text-ink-soft">
                    Sudah punya akun?{" "}
                    <Link href="/login" className="link-editorial text-ink">
                      Masuk di sini
                    </Link>
                  </p>
                </form>
              </div>
            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-soft">
              Data katalog dan akun demo adalah data dummy prototipe akademik. Tidak ada transaksi
              atau pembayaran.
            </p>
          </div>
        </div>

        {/* Panel cerita */}
        <aside className="hidden lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="kicker">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Emina × SkinMatch
              </span>
              <span className="h-px w-10 bg-ink/30" aria-hidden="true" />
              <span className="kicker !text-ink-soft">Edisi Daftar</span>
            </div>

            <h2 className="mt-4 max-w-[30rem] font-display text-[2.35rem] leading-[0.94] tracking-tight xl:text-[2.9rem]">
              Lima langkah.
              <br />
              <span className="display-italic text-persimmon">Tiga produk</span> yang pas.
            </h2>

            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-ink-soft">
              Satu akun untuk menyimpan profil kulit dan semua hasil rekomendasimu.
            </p>

            <ol className="mt-6 border-t border-ink/20">
              {JOURNEY.map((step, index) => (
                <li key={step.title} className="flex gap-4 border-b border-ink/15 py-3">
                  <span className="font-display text-2xl leading-none text-ink/35">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base leading-snug">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-6">
            <div className="flex items-center gap-3 border border-ink/25 bg-lavender p-3">
              <div className="flex -space-x-2">
                {["water-calming.png", "cleanser-niacinamide.png", "ms-pimple-gel.png"].map(
                  (image) => (
                    <span
                      key={image}
                      className="relative h-12 w-12 overflow-hidden border-2 border-white bg-white"
                    >
                      <Image
                        src={`/products/${image}`}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    </span>
                  ),
                )}
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-xs font-semibold">
                  <Check className="h-3.5 w-3.5 shrink-0 text-persimmon" aria-hidden="true" />
                  3 rekomendasi per kuesioner
                </p>
                <p className="text-[11px] text-ink-soft">Dipilih dari katalog Emina asli</p>
              </div>
              <History className="ml-auto h-5 w-5 shrink-0 text-ink/45" aria-hidden="true" />
            </div>
            <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-soft">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Hasil rekomendasi bersifat panduan, bukan diagnosis medis.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
