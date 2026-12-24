import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ImageIcon } from "lucide-react";
import {
  CATEGORY_LABELS,
  SKIN_TYPE_LABELS,
  TEXTURE_LABELS,
  formatRupiah,
} from "@/lib/labels";
import type { AssessmentItem } from "@/lib/types";

/**
 * Kartu hasil rekomendasi: menampilkan alasan pemilihan yang disimpan saat
 * kuesioner diisi, ditambah manfaat & jenis kulit dari data produk.
 */
export default function RecommendationCard({
  item,
  rank,
}: {
  item: AssessmentItem;
  rank: number;
}) {
  const { product } = item;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-ink/15 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_16px_28px_-24px_rgba(52,44,53,0.55)]">
      <div className="product-media relative aspect-[4/3] w-full overflow-hidden border-b border-ink/10 p-3">
        <div className="relative h-full w-full overflow-hidden bg-white">
          {product.image_url ? (
            <Image
              src={product.image_url}
              unoptimized
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-rose/60" aria-hidden="true">
              <ImageIcon className="h-10 w-10" />
            </div>
          )}
        </div>

        <span className="absolute left-3 top-3 bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-ink">
          {CATEGORY_LABELS[product.category]}
        </span>

        {item.matchPercent !== null ? (
          <span className="absolute right-0 top-0 flex flex-col items-end border-b border-l border-ink/15 bg-white px-3 py-1.5">
            <span className="font-display text-2xl leading-none text-ink">{item.matchPercent}%</span>
            <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-ink-soft">
              cocok
            </span>
          </span>
        ) : (
          <span className="absolute right-0 top-0 border-b border-l border-ink/15 bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink-soft">
            Pilihan populer
          </span>
        )}

        <span className="absolute bottom-0 left-0 flex items-baseline gap-1 bg-ink px-3 py-1 font-display text-3xl leading-none text-bg">
          {String(rank).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="kicker !text-[0.56rem] !text-ink-soft">{product.brand}</p>

        <h3 className="mt-1 line-clamp-2 font-display text-[1.05rem] leading-snug">
          {product.name}
        </h3>
        <p className="mt-1 text-xs text-ink-soft">
          {CATEGORY_LABELS[product.category]} · {formatRupiah(product.price)}
        </p>

        {product.benefits.length > 0 && (
          <div className="mt-3">
            <p className="kicker !text-[0.56rem] !text-ink-soft">Manfaat</p>
            <ul className="mt-1.5 space-y-1">
              {product.benefits.slice(0, 3).map((benefit) => (
                <li key={benefit} className="flex gap-1.5 text-xs leading-snug text-ink">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3">
          <p className="kicker !text-[0.56rem] !text-ink-soft">Jenis kulit yang sesuai</p>
          <p className="mt-1 text-xs leading-snug text-ink">
            {product.skin_types.map((skin) => SKIN_TYPE_LABELS[skin]).join(" · ")}
          </p>
        </div>

        <div className="mt-3 border-l-2 border-persimmon bg-paper py-2 pl-3 pr-2">
          <p className="kicker !text-[0.56rem] !text-persimmon">Kenapa cocok</p>
          <ul className="mt-1 space-y-1">
            {item.reasons.slice(0, 4).map((reason) => (
              <li key={reason} className="text-xs leading-snug text-ink">
                {reason}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-2.5 text-[10px] uppercase tracking-[0.08em] text-ink-soft">
          Tekstur {TEXTURE_LABELS[product.texture].toLowerCase()}
        </p>

        <Link
          href={`/produk/${product.id}`}
          className="mt-auto flex items-center justify-between gap-2 border-t border-ink/15 pt-3 text-xs font-semibold text-ink"
        >
          Lihat detail produk
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
