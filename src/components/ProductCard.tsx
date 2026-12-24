import RatingStars from "@/components/RatingStars";
import {
  CATEGORY_LABELS,
  CONCERN_LABELS,
  SKIN_TYPE_LABELS,
  TEXTURE_LABELS,
  formatRupiah,
  type Category,
} from "@/lib/labels";
import type { Product } from "@/lib/types";

const CATEGORY_STYLE: Record<Category, { gradient: string; emoji: string }> = {
  cleanser: { gradient: "linear-gradient(135deg,#dbeafe,#f0f9ff)", emoji: "🫧" },
  toner: { gradient: "linear-gradient(135deg,#ede9fe,#faf5ff)", emoji: "💧" },
  serum: { gradient: "linear-gradient(135deg,#fde8c8,#fffaf0)", emoji: "✨" },
  moisturizer: { gradient: "linear-gradient(135deg,#d7f0df,#f0fdf4)", emoji: "🌿" },
  sunscreen: { gradient: "linear-gradient(135deg,#fdf0b5,#fefce8)", emoji: "☀️" },
  treatment: { gradient: "linear-gradient(135deg,#fbdde6,#fdf2f8)", emoji: "🎯" },
};

export type ProductCardItem = {
  matchPercent: number | null;
  reasons: string[];
  score: number | null;
};

export default function ProductCard({
  product,
  item,
  assessmentId,
  initialRating = null,
  readOnly = false,
}: {
  product: Product;
  item?: ProductCardItem;
  assessmentId?: number;
  initialRating?: number | null;
  readOnly?: boolean;
}) {
  const style = CATEGORY_STYLE[product.category];
  const extraSkin = product.skin_types.length - 2;
  const extraConcerns = product.concerns.length - 2;

  return (
    <article className="card flex h-full flex-col p-4">
      <div
        className="relative flex h-28 items-start justify-between overflow-hidden rounded-2xl p-3"
        style={{ background: style.gradient }}
      >
        <span className="chip bg-white/80 backdrop-blur">{CATEGORY_LABELS[product.category]}</span>
        <span className="pr-1 text-4xl" aria-hidden="true">
          {style.emoji}
        </span>
        <span className="absolute -bottom-6 -right-4 h-24 w-24 rounded-full bg-white/30" aria-hidden="true" />
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-dark">
          {product.brand}
        </p>
        <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug">{product.name}</h3>
        <p className="mt-1 font-semibold text-ink">{formatRupiah(product.price)}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{product.description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.skin_types.slice(0, 2).map((skin) => (
            <span key={skin} className="chip chip-sage">
              {SKIN_TYPE_LABELS[skin]}
            </span>
          ))}
          {extraSkin > 0 && <span className="chip chip-sage">+{extraSkin} kulit</span>}
          {product.concerns.slice(0, 2).map((concern) => (
            <span key={concern} className="chip chip-rose">
              {CONCERN_LABELS[concern]}
            </span>
          ))}
          {extraConcerns > 0 && <span className="chip chip-rose">+{extraConcerns}</span>}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-stone-500">
          <span>Tekstur {TEXTURE_LABELS[product.texture].toLowerCase()}</span>
          {product.fragrance_free && <span>· Bebas parfum</span>}
          {product.alcohol_free && <span>· Bebas alkohol</span>}
        </div>

        {item && (
          <div className="mt-4 flex-1 rounded-2xl bg-[#fbf6ef] p-3">
            {item.matchPercent !== null ? (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Skor kemiripan
                  </span>
                  <span className="font-display text-xl font-bold text-gold-dark">
                    {item.matchPercent}%
                  </span>
                </div>
                <div
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#eadfd0]"
                  role="img"
                  aria-label={`Skor kemiripan ${item.matchPercent} persen`}
                >
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${Math.max(4, item.matchPercent)}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Produk populer yang sesuai filter
              </p>
            )}
            <ul className="mt-2.5 space-y-1">
              {item.reasons.map((reason) => (
                <li key={reason} className="flex gap-1.5 text-sm leading-snug text-stone-700">
                  <span className="mt-0.5 text-gold-dark" aria-hidden="true">
                    ✓
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {item && assessmentId !== undefined && (
          <RatingStars
            assessmentId={assessmentId}
            productId={product.id}
            initialRating={initialRating}
            readOnly={readOnly}
          />
        )}
      </div>
    </article>
  );
}
