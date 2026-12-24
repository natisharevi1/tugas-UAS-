import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="page-wrap grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose text-base font-bold text-white">
              e
            </span>
            <span className="font-display text-base font-semibold">
              emina <span className="text-ink-soft">×</span>{" "}
              <span className="text-rose-dark">SkinMatch</span>
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
            Katalog dan rekomendasi skincare Emina untuk membantu kamu mengenali kebutuhan kulit.
            Hasil bersifat panduan, bukan diagnosis medis.
          </p>
        </div>
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink">
            Jelajahi
          </p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>
              <Link href="/" className="hover:text-rose-dark">
                Katalog produk
              </Link>
            </li>
            <li>
              <Link href="/kuesioner" className="hover:text-rose-dark">
                Kuesioner kulit
              </Link>
            </li>
            <li>
              <Link href="/riwayat" className="hover:text-rose-dark">
                Riwayat hasil
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink">
            Catatan
          </p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>Nama, harga, dan foto produk berasal dari situs resmi Emina.</li>
            <li>Atribut katalog adalah data kurasi untuk prototipe, bukan katalog resmi Emina.</li>
            <li>Tidak ada transaksi, keranjang, atau pembayaran.</li>
            <li>Gunakan produk baru secara bertahap bila kulit sensitif.</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-ink-soft">
        © 2026 SkinMatch × Emina — prototipe katalog &amp; rekomendasi skincare.
      </div>
    </footer>
  );
}
