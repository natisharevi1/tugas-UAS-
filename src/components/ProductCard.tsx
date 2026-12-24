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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-ink/15 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_16px_28px_-24px_rgba(52,44,53,0.55)]">
      <div className="product-media relative aspect-[4/3] w-full overflow-hidden border-b border-ink/10 p-3">
        <div className="relative h-full w-full overflow-hidden bg-white">
          {product.image_url ? (
            <Image
              src={product.image_url}
              unoptimized
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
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

        {item?.matchPercent !== null && item?.matchPercent !== undefined && (
          <span className="absolute right-0 top-0 flex items-baseline gap-0.5 bg-ink px-2.5 py-1.5 font-display text-lg leading-none text-bg">
            {item.matchPercent}
            <span className="text-[9px] font-semibold">%</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="kicker !text-[0.56rem] !text-ink-soft">{product.brand}</p>

        <h3 className="mt-1.5 line-clamp-2 font-display text-[1.02rem] leading-snug">
          {product.name}
        </h3>

        <p className="mt-2 font-display text-base font-semibold text-ink">
          {formatRupiah(product.price)}
        </p>

        <p className="mt-1.5 text-[11px] leading-snug text-ink-soft">
          {product.skin_types.length >= 5
            ? "Cocok untuk semua jenis kulit"
            : `Untuk kulit ${product.skin_types
                .map((skin) => SKIN_TYPE_LABELS[skin].toLowerCase())
                .join(" · ")}`}
        </p>

        {item && (
          <div className="mt-3 border-t border-ink/15 pt-2.5">
            {item.matchPercent === null && (
              <p className="kicker !text-[0.56rem] !text-ink-soft">Pilihan populer</p>
            )}
            <ul className="mt-1 space-y-1">
              {item.reasons.slice(0, 2).map((reason) => (
                <li key={reason} className="flex gap-1.5 text-[11px] leading-snug text-ink-soft">
                  <span className="text-persimmon" aria-hidden="true">
                    —
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link
          href={`/produk/${product.id}`}
          className="mt-auto flex items-center justify-between gap-2 border-t border-ink/15 pt-3 text-xs font-semibold text-ink"
        >
          Lihat detail
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
