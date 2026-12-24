import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-ink/20 bg-paper">
      <div className="page-wrap grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-ink bg-ink font-display text-base leading-none text-bg">
              e
            </span>
            <span className="flex items-baseline gap-1.5">
              <span className="font-display text-base lowercase leading-none">emina</span>
              <span className="text-[11px] leading-none text-ink-soft" aria-hidden="true">
                ×
              </span>
              <span className="kicker !text-[0.55rem]">SkinMatch</span>
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
            Katalog dan rekomendasi skincare Emina untuk membantu kamu mengenali kebutuhan kulit.
            Hasil bersifat panduan, bukan diagnosis medis.
          </p>
        </div>
        <div>
          <p className="kicker !text-[0.56rem] !text-ink-soft">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm text-ink">
            <li>
              <Link href="/" className="link-editorial">
                Katalog produk
              </Link>
            </li>
            <li>
              <Link href="/kuesioner" className="link-editorial">
                Kuesioner kulit
              </Link>
            </li>
            <li>
              <Link href="/riwayat" className="link-editorial">
                Riwayat hasil
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="kicker !text-[0.56rem] !text-ink-soft">Catatan</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>Nama, harga, dan foto produk berasal dari situs resmi Emina.</li>
            <li>Atribut katalog adalah data kurasi untuk prototipe, bukan katalog resmi Emina.</li>
            <li>Tidak ada transaksi, keranjang, atau pembayaran.</li>
            <li>Gunakan produk baru secara bertahap bila kulit sensitif.</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink/15 py-4 text-center text-[11px] uppercase tracking-[0.1em] text-ink-soft">
        © 2026 SkinMatch × Emina — prototipe katalog &amp; rekomendasi skincare
      </div>
    </footer>
  );
}
