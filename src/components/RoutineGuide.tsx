import Image from "next/image";
import Link from "next/link";
import { ImageIcon, Moon, Sun, Sunrise } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/labels";
import type { RoutinePlan, RoutineStep } from "@/lib/types";

function StepRow({ step }: { step: RoutineStep }) {
  const { product } = step;
  return (
    <li className="flex gap-3">
      <span className="w-5 shrink-0 pt-0.5 font-display text-lg leading-none text-ink/35">
        {step.order}
      </span>
      <div className="flex min-w-0 flex-1 gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-ink/15 bg-white">
          {product.image_url ? (
            <Image
              src={product.image_url}
              unoptimized
              alt={product.name}
              fill
              sizes="56px"
              className="object-contain p-1"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-rose/50" aria-hidden="true">
              <ImageIcon className="h-5 w-5" />
            </span>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="kicker !text-[0.52rem] !text-ink-soft">
              {CATEGORY_LABELS[step.category]}
            </span>
            {step.source === "complement" && (
              <span className="border border-ink/20 bg-butter-soft px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-ink">
                Pelengkap
              </span>
            )}
          </div>
          <Link
            href={`/produk/${product.id}`}
            className="line-clamp-2 text-sm font-semibold leading-snug text-ink hover:text-persimmon"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 text-xs leading-snug text-ink-soft">{step.note}</p>
        </div>
      </div>
    </li>
  );
}

function RoutineColumn({
  title,
  subtitle,
  icon: Icon,
  tone,
  steps,
}: {
  title: string;
  subtitle: string;
  icon: typeof Sun;
  tone: "pink" | "lavender";
  steps: RoutineStep[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/15 bg-white">
      <div
        className={`flex items-center gap-2.5 border-b border-ink/15 px-4 py-3 ${
          tone === "pink" ? "bg-pink" : "bg-lavender"
        }`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-base leading-tight">{title}</h3>
          <p className="text-[11px] text-ink/65">{subtitle}</p>
        </div>
      </div>
      <div className="p-4">
        {steps.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Belum ada produk kategori ini di katalog, jadi langkahnya tidak ditampilkan.
          </p>
        ) : (
          <ol className="space-y-4">
            {steps.map((step) => (
              <StepRow key={`${step.category}-${step.product.id}`} step={step} />
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export default function RoutineGuide({ routine }: { routine: RoutinePlan }) {
  return (
    <section className="mt-9 border-t border-ink/25 pt-5" aria-labelledby="rutinitas-title">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="kicker">
            <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
            Rutinitas harian
          </span>
          <h2 id="rutinitas-title" className="mt-1 font-display text-2xl sm:text-3xl">
            Urutan pagi &amp; malam
          </h2>
        </div>
        <p className="max-w-xs text-[11px] leading-snug text-ink-soft">
          Disusun dari kategori produk di katalog Emina, bukan urutan acak.
        </p>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <RoutineColumn
          title="Rutinitas Pagi"
          subtitle="Melindungi kulit sebelum beraktivitas"
          icon={Sun}
          tone="pink"
          steps={routine.morning}
        />
        <RoutineColumn
          title="Rutinitas Malam"
          subtitle="Membersihkan dan merawat sebelum tidur"
          icon={Moon}
          tone="lavender"
          steps={routine.night}
        />
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
        Urutan ini adalah panduan umum berdasarkan kategori produk. Ikuti petunjuk pemakaian pada
        kemasan masing-masing produk. Hentikan pemakaian bila kulit terasa perih atau gatal.
      </p>
    </section>
  );
}
