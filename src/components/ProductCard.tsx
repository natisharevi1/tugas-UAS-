import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ImageIcon } from "lucide-react";
import {
  CATEGORY_LABELS,
  SKIN_TYPE_LABELS,
  formatRupiah,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

export type ProductCardItem = {
  matchPercent: number | null;
  reasons: string[];
  score: number | null;
};

export default function ProductCard({
  product,
  item,
}: {
  product: Product;
  item?: ProductCardItem;
}) {
  return (
    <article className="card card-lift group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line bg-white">
        {product.image_url ? (
          <Image
            src={product.image_url}
            unoptimized
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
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
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-dark">
          {product.brand}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold leading-snug">
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {product.skin_types.slice(0, 2).map((skin) => (
            <span key={skin} className="chip chip-lavender">
              {SKIN_TYPE_LABELS[skin]}
            </span>
          ))}
          {product.skin_types.length > 2 && (
            <span className="chip">+{product.skin_types.length - 2}</span>
          )}
        </div>

        <p className="mt-2.5 font-display text-base font-semibold text-ink">
          {formatRupiah(product.price)}
        </p>

        {item && (
          <div className="mt-3 rounded-xl bg-pink-soft p-3">
            {item.matchPercent !== null ? (
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                  Kecocokan
                </span>
                <span className="font-display text-lg font-bold text-rose-dark">
                  {item.matchPercent}%
                </span>
              </div>
            ) : (
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                Pilihan populer
              </p>
            )}
            <ul className="mt-1.5 space-y-1">
              {item.reasons.slice(0, 3).map((reason) => (
                <li key={reason} className="flex gap-1.5 text-xs leading-snug text-ink">
                  <span className="mt-0.5 text-rose" aria-hidden="true">
                    •
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link
          href={`/produk/${product.id}`}
          className="btn btn-outline btn-sm mt-4 w-full justify-between"
        >
          Lihat Detail
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
