import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ImageIcon, Sparkles } from "lucide-react";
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
    <article className="card card-lift group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line bg-white">
        {product.image_url ? (
          <Image
            src={product.image_url}
            unoptimized
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-rose/60" aria-hidden="true">
            <ImageIcon className="h-10 w-10" />
          </div>
        )}
        <span className="absolute left-3 top-3 chip chip-rose">{CATEGORY_LABELS[product.category]}</span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-dark">
            {product.brand}
          </p>
          {item.matchPercent !== null ? (
            <span className="chip chip-lavender shrink-0">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {item.matchPercent}% cocok
            </span>
          ) : (
            <span className="chip shrink-0">Pilihan populer</span>
          )}
        </div>

        <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold leading-snug">
          {product.name}
        </h3>
        <p className="mt-1 text-sm text-ink-soft">
          {CATEGORY_LABELS[product.category]} · {formatRupiah(product.price)}
        </p>

        {product.benefits.length > 0 && (
          <div className="mt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Manfaat</p>
            <ul className="mt-1.5 space-y-1">
              {product.benefits.slice(0, 3).map((benefit) => (
                <li key={benefit} className="flex gap-1.5 text-xs leading-snug text-ink">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose" aria-hidden="true" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
            Jenis kulit yang sesuai
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.skin_types.map((skin) => (
              <span key={skin} className="chip">
                {SKIN_TYPE_LABELS[skin]}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-pink-soft p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-ink">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Alasan direkomendasikan
          </p>
          <ul className="mt-1.5 space-y-1">
            {item.reasons.slice(0, 4).map((reason) => (
              <li key={reason} className="flex gap-1.5 text-xs leading-snug text-ink">
                <span className="mt-0.5 text-rose" aria-hidden="true">
                  •
                </span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-3 text-[11px] leading-snug text-ink-soft">
          Tekstur {TEXTURE_LABELS[product.texture].toLowerCase()} · Peringkat #{rank}
        </p>

        <Link
          href={`/produk/${product.id}`}
          className="btn btn-outline btn-sm mt-3 w-full justify-between"
        >
          Lihat detail produk
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
