import Link from "next/link";

const STEPS = [
  {
    n: "01",
    title: "Isi kuesioner singkat",
    text: "Tujuh pertanyaan tentang jenis kulit, keluhan, sensitivitas, budget, dan preferensi tekstur Anda.",
    emoji: "📝",
  },
  {
    n: "02",
    title: "AI menghitung kecocokan",
    text: "Sistem menyaring produk yang aman sesuai kebutuhan Anda, lalu menghitung skor kemiripan dengan cosine similarity.",
    emoji: "🧮",
  },
  {
    n: "03",
    title: "Terima 3 produk + alasannya",
    text: "Setiap rekomendasi dilengkapi skor kemiripan dan alasan berbasis atribut produk yang bisa Anda nilai 1–5 bintang.",
    emoji: "✨",
  },
];

const HIGHLIGHTS = [
  {
    emoji: "🎯",
    title: "Personalisasi, bukan asal populer",
    text: "Produk diurutkan dari skor kemiripan terhadap profil kulit Anda — popularitas hanya menjadi penentu bila skor seri.",
  },
  {
    emoji: "🛡️",
    title: "Aturan aman lebih dulu",
    text: "Produk harus aktif, sesuai jenis kulit, masuk budget, dan bebas parfum bila kulit Anda sensitif. Tidak ada produk yang lolos aturan ini.",
  },
  {
    emoji: "🔍",
    title: "Alasan yang bisa diperiksa",
    text: "Setiap skor disertai alasan dari atribut produk (mis. bebas alkohol, tekstur ringan), bukan kalimat promosi.",
  },
];

const STATS = [
  { value: "7", label: "pertanyaan", note: "sekali isi" },
  { value: "24", label: "produk dummy", note: "5 jenis kulit" },
  { value: "3", label: "rekomendasi", note: "berikut alasan" },
  { value: "0,956", label: "precision@3", note: "60 profil uji dummy" },
];

const PREVIEW = [
  { name: "Foaming Facial Cleanser", brand: "CeraVe", score: 71, emoji: "🫧", track: "#dbeafe" },
  { name: "Normaderm BHA Anti-Acne Serum", brand: "Vichy", score: 58, emoji: "🎯", track: "#fbdde6" },
  { name: "Hydrating Facial Cleanser", brand: "CeraVe", score: 41, emoji: "🫧", track: "#d7f0df" },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-40 -top-32 h-[34rem] w-[34rem] rounded-full opacity-70 blur-2xl"
          style={{ background: "radial-gradient(circle,#f6e2bf,transparent 68%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-48 top-56 h-[30rem] w-[30rem] rounded-full opacity-60 blur-2xl"
          style={{ background: "radial-gradient(circle,#e9d3d7,transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#dcc6a6] to-transparent"
          aria-hidden="true"
        />

        <div className="page-wrap relative grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:py-20">
          <div className="rise-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e7d6bf] bg-white/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              Prototipe akademik · UAS AI dalam Bisnis
            </span>

            <h1 className="mt-5 font-display text-[2.3rem] font-semibold leading-[1.08] tracking-tight sm:text-[2.7rem] lg:text-[3.3rem]">
              Skincare yang <span className="text-shine">benar-benar cocok</span>.
              <span className="mt-2 block font-display text-[0.58em] font-normal italic tracking-normal text-stone-500">
                Bukan sekadar viral.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              SkinMatch L&apos;Oréal mencocokkan profil kulit Anda dengan 24 produk perawatan
              kulit memakai <strong className="font-semibold text-ink">cosine similarity</strong>.
              Tujuh pertanyaan, tiga rekomendasi, lengkap dengan alasan yang bisa Anda periksa.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/quiz" className="btn btn-gold text-base">
                Mulai kuesioner <span aria-hidden="true">→</span>
              </Link>
              <Link href="/produk" className="btn btn-outline text-base">
                Lihat katalog produk
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-sage" aria-hidden="true">✓</span> Gratis, cukup daftar akun
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-sage" aria-hidden="true">✓</span> Hasil muncul hitungan detik
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-stone-400" aria-hidden="true">ⓘ</span> Bukan diagnosis medis
              </span>
            </div>
          </div>

          {/* Kartu ilustrasi hasil */}
          <div className="relative mx-auto w-full max-w-md rise-in delay-1 lg:max-w-sm">
            <div
              className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-br from-[#f3e2c8] via-[#f7efe3] to-[#ead9d6] opacity-80 blur-[2px]"
              aria-hidden="true"
            />
            <div className="card relative z-10 overflow-hidden p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                    Contoh hasil
                  </p>
                  <p className="font-display text-lg font-semibold">Rekomendasi untuk Anda</p>
                </div>
                <span className="chip chip-sage">
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden="true" /> 3 cocok
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip chip-gold">🛡️ Hard filter</span>
                <span className="chip">📐 Cosine similarity</span>
              </div>
              <div className="mt-4 space-y-3">
                {PREVIEW.map((item, index) => (
                  <div
                    key={item.name}
                    className="group flex items-center gap-3 rounded-2xl border border-[#efe4d7] bg-[#fdfaf6] p-3 transition hover:border-[#e3cfb4] hover:bg-white"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                      style={{ background: item.track }}
                      aria-hidden="true"
                    >
                      {item.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-dark">
                        #{index + 1} · {item.brand}
                      </p>
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#eadfd0]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#d9b479] to-[#a97736]"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                    <span className="font-display text-lg font-bold text-gold-dark">
                      {item.score}%
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-4 rounded-xl bg-sage/10 px-3 py-2 text-[11px] leading-relaxed text-[#44604c]">
                Ilustrasi tampilan. Skor asli dihitung dari jawaban kuesioner Anda dan data produk
                dummy.
              </p>
            </div>
          </div>
        </div>

        {/* Pita statistik */}
        <div className="page-wrap pb-4">
          <dl className="grid grid-cols-2 divide-y divide-[#ece0d2] rounded-[1.5rem] border border-[#ece0d2] bg-white/70 backdrop-blur sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-5 py-4 text-center sm:py-5">
                <dd className="font-display text-2xl font-bold text-ink sm:text-[1.7rem]">
                  {stat.value}
                </dd>
                <dt className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                  {stat.label}
                </dt>
                <p className="mt-0.5 text-[11px] text-stone-400">{stat.note}</p>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-center text-[11px] text-stone-400">
            Angka di atas berasal dari data dummy dan evaluasi 60 profil uji (lihat laporan).
          </p>
        </div>
      </section>

      {/* ---------------- Cara kerja ---------------- */}
      <section className="page-wrap py-12">
        <div className="grid gap-4 md:grid-cols-[1.15fr_0.85fr] md:items-end">
          <div>
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> Cara kerja
            </span>
            <h2 className="mt-2 max-w-lg font-display text-3xl font-semibold tracking-tight sm:text-[2.1rem]">
              Tiga langkah menuju rekomendasi
            </h2>
            <div className="rule-gold mt-4" aria-hidden="true" />
          </div>
          <p className="text-sm leading-relaxed text-stone-600 md:pb-1">
            Sederhana untuk pengguna, transparan di balik layar: dari kuesioner ke skor kemiripan
            dalam hitungan detik.
          </p>
        </div>

        <div className="relative mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <article key={step.n} className="card card-lift relative p-6">
              <div className="flex items-start justify-between">
                <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2e2620] to-[#15110e] font-display text-lg font-bold text-[#eccd99] shadow-[0_12px_22px_-16px_rgba(23,19,15,0.9)]">
                  {step.n}
                </span>
                <span className="text-2xl opacity-90" aria-hidden="true">
                  {step.emoji}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- Keunggulan ---------------- */}
      <section className="page-wrap py-6">
        <div className="relative overflow-hidden rounded-[1.9rem] bg-gradient-to-br from-[#241e19] via-[#1c1713] to-[#2a211a] px-6 py-10 text-white shadow-[0_40px_80px_-60px_rgba(23,19,15,1)] sm:px-10 sm:py-12">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(circle,#c99a54,transparent 70%)" }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full opacity-20 blur-3xl"
            style={{ background: "radial-gradient(circle,#c97d86,transparent 70%)" }}
            aria-hidden="true"
          />

          <div className="relative grid gap-9 lg:grid-cols-2 lg:items-start">
            <div className="lg:pt-1">
              <span className="eyebrow !text-[#e9c98f]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e9c98f]" aria-hidden="true" />{" "}
                Mengapa SkinMatch
              </span>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[2.1rem]">
                Rekomendasi yang bisa diperiksa
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-300">
                Sistem tidak memilih produk secara acak. Setiap keputusan berasal dari jawaban
                kuesioner Anda dan atribut nyata pada data produk.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/register" className="btn btn-gold">
                  Coba sekarang
                </Link>
                <Link
                  href="/login"
                  className="btn border border-white/25 bg-white/5 text-white hover:bg-white/10"
                >
                  Masuk dengan akun demo
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition hover:border-[#e9c98f]/40 hover:bg-white/[0.09]"
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-lg"
                    aria-hidden="true"
                  >
                    {item.emoji}
                  </span>
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-stone-300">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Catatan jujur + ajakan ---------------- */}
      <section className="page-wrap py-8">
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-dashed border-[#d8c7b2] bg-[#fbf5ec]/80 p-5 text-sm leading-relaxed text-stone-600">
            <strong className="text-ink">Catatan jujur:</strong> SkinMatch adalah prototipe
            akademik untuk tugas UAS dan <strong>tidak terafiliasi</strong> dengan L&apos;Oréal.
            Semua produk, merek, harga, dan rating dalam sistem ini adalah{" "}
            <strong>data dummy</strong>. Hasil rekomendasi bersifat informatif dan bukan diagnosis
            atau saran medis.
          </div>

          <div className="card flex flex-col justify-between p-5">
            <div>
              <p className="eyebrow">Siap mencoba?</p>
              <p className="mt-2 font-display text-lg font-semibold leading-snug">
                Butuh waktu kurang dari dua menit.
              </p>
            </div>
            <Link href="/quiz" className="btn btn-primary mt-4 w-full">
              Isi kuesioner sekarang
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
