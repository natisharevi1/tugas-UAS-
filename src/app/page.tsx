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
    text: "Produk harus aktif, sesuai jenis kulit, masuk budget, dan bebas parfum bila kulit Anda sensitif atau pernah iritasi.",
  },
  {
    emoji: "💬",
    title: "Alasan yang transparan",
    text: "Anda melihat alasan tiap produk direkomendasikan, dan bisa memberi rating untuk membantu evaluasi kualitas sistem.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full opacity-60"
          style={{ background: "radial-gradient(circle,#f3dfc0,transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full opacity-50"
          style={{ background: "radial-gradient(circle,#e8d5d8,transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="page-wrap relative grid items-center gap-10 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-20">
          <div>
            <span className="eyebrow">
              <span aria-hidden="true">✦</span> Prototipe akademik · UAS AI dalam Bisnis
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              Temukan skincare yang{" "}
              <span className="text-gold-dark">benar-benar cocok</span> dengan kulitmu.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              SkinMatch L&apos;Oréal adalah purwarupa sistem rekomendasi berbasis AI untuk lini
              produk perawatan kulit L&apos;Oréal. Jawab 7 pertanyaan, dapatkan 3 produk yang
              paling mirip dengan kebutuhan kulitmu — lengkap dengan alasannya.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/quiz" className="btn btn-gold text-base">
                Mulai kuesioner <span aria-hidden="true">→</span>
              </Link>
              <Link href="/produk" className="btn btn-outline text-base">
                Lihat katalog produk
              </Link>
            </div>
            <p className="mt-4 text-xs text-stone-500">
              Gratis · Cukup daftar akun · Bukan diagnosis medis
            </p>
          </div>

          {/* Kartu ilustrasi */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="card relative z-10 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-dark">
                Contoh hasil rekomendasi
              </p>
              <div className="mt-4 space-y-3">
                {[
                  { name: "Foaming Facial Cleanser", brand: "CeraVe", score: 71, emoji: "🫧" },
                  { name: "Normaderm BHA Anti-Acne Serum", brand: "Vichy", score: 58, emoji: "🎯" },
                  { name: "Hydrating Facial Cleanser", brand: "CeraVe", score: 41, emoji: "🫧" },
                ].map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 rounded-2xl border border-[#efe4d7] bg-[#fdfaf6] p-3"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand text-xl"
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
                          className="h-full rounded-full bg-gold"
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
            <div
              className="absolute -bottom-5 -right-5 -z-0 h-full w-full rounded-[1.6rem] border border-[#e6d6c2] bg-[#f7ecdc]"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section className="page-wrap py-10">
        <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">Cara kerja</span>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Tiga langkah menuju rekomendasi personal
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-stone-600">
            Sederhana untuk pengguna, transparan di balik layar: dari kuesioner ke skor kemiripan
            dalam hitungan detik.
          </p>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <article key={step.n} className="card relative p-6">
              <div className="flex items-start justify-between">
                <span className="font-display text-4xl font-bold text-[#e3d2ba]">{step.n}</span>
                <span className="text-2xl" aria-hidden="true">
                  {step.emoji}
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Keunggulan */}
      <section className="page-wrap py-10">
        <div className="overflow-hidden rounded-[1.75rem] bg-ink px-6 py-10 text-white sm:px-10">
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center">
            <div>
              <span className="eyebrow !text-[#e9c98f]">Mengapa SkinMatch</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                Rekomendasi yang bisa dipertanggungjawabkan
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                Sistem tidak memilih produk secara acak. Setiap keputusan berasal dari jawaban
                kuesioner Anda dan atribut nyata pada data produk.
              </p>
              <Link href="/register" className="btn btn-gold mt-6">
                Coba sekarang
              </Link>
            </div>
            <div className="space-y-3">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <span className="text-xl" aria-hidden="true">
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

      {/* Catatan jujur */}
      <section className="page-wrap py-8">
        <div className="rounded-2xl border border-dashed border-[#d8c7b2] bg-[#fbf5ec] p-5 text-sm leading-relaxed text-stone-600">
          <strong className="text-ink">Catatan jujur:</strong> SkinMatch adalah prototipe
          akademik untuk tugas UAS dan <strong>tidak terafiliasi</strong> dengan L&apos;Oréal.
          Semua produk, merek, harga, dan rating dalam sistem ini adalah <strong>data dummy</strong>.
          Hasil rekomendasi bersifat informatif dan bukan diagnosis atau saran medis.
        </div>
      </section>
    </>
  );
}
