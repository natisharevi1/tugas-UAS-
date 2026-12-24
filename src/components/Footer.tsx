import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative mt-16 bg-gradient-to-b from-[#241e19] to-[#15110e] text-stone-300">
      <span
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c99a54]/60 to-transparent"
        aria-hidden="true"
      />
      <div className="page-wrap grid gap-8 py-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9c98f] font-display text-lg font-bold text-ink">
              S
            </span>
            <span className="font-display text-lg font-semibold text-white">SkinMatch</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-400">
            Prototipe akademik untuk UAS &ldquo;AI dalam Bisnis&rdquo;. Proyek ini{" "}
            <strong className="text-stone-200">tidak terafiliasi</strong> dengan L&apos;Oréal.
          </p>
        </div>
        <div className="text-sm leading-relaxed text-stone-400">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e9c98f]">
            Data &amp; etika
          </p>
          <p>
            Semua produk, harga, pengguna, dan rating adalah <strong>data dummy</strong>. Tidak ada
            data pribadi asli. Hasil rekomendasi bukan diagnosis medis.
          </p>
        </div>
        <div className="text-sm leading-relaxed text-stone-400">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e9c98f]">
            Navigasi
          </p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/produk" className="hover:text-white">
                Katalog produk
              </Link>
            </li>
            <li>
              <Link href="/quiz" className="hover:text-white">
                Kuesioner kulit
              </Link>
            </li>
            <li>
              <Link href="/riwayat" className="hover:text-white">
                Riwayat kuesioner
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-stone-500">
        © 2026 SkinMatch — proyek mahasiswa. Katalog simulasi; bukan katalog resmi L&apos;Oréal.
      </div>
    </footer>
  );
}
