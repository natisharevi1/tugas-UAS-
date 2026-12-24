import Image from "next/image";
import Link from "next/link";
import { ImageIcon, Moon, Sun, Sunrise } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/labels";
import type { RoutinePlan, RoutineStep } from "@/lib/types";

function StepRow({ step }: { step: RoutineStep }) {
  const { product } = step;
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-rose-dark ring-1 ring-line">
        {step.order}
      </span>
      <div className="flex min-w-0 flex-1 gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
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
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-rose-dark">
              {CATEGORY_LABELS[step.category]}
            </span>
            {step.source === "complement" && (
              <span className="chip !px-1.5 !py-0.5 text-[10px]">Pelengkap rutinitas</span>
            )}
          </div>
          <Link
            href={`/produk/${product.id}`}
            className="line-clamp-2 text-sm font-semibold leading-snug hover:text-rose-dark"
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
    <div className="card overflow-hidden">
      <div className={tone === "pink" ? "bg-pink-soft px-5 py-4" : "bg-lavender-soft px-5 py-4"}>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-rose-dark">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold">{title}</h3>
            <p className="text-xs text-ink-soft">{subtitle}</p>
          </div>
        </div>
      </div>
      <div className="p-5">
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
    <section className="mt-8" aria-labelledby="rutinitas-title">
      <span className="eyebrow">
        <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
        Rutinitas harian
      </span>
      <h2 id="rutinitas-title" className="mt-1.5 font-display text-lg font-bold">
        Urutan skincare pagi &amp; malam
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        Panduan sederhana memakai produk dari katalog Emina. Sesuaikan dengan kenyamanan kulitmu.
      </p>

      <div className="mt-3 grid gap-4 md:grid-cols-2">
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

      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Urutan ini adalah panduan umum berdasarkan kategori produk. Ikuti petunjuk pemakaian pada
        kemasan masing-masing produk. Hentikan pemakaian bila kulit terasa perih atau gatal.
      </p>
    </section>
  );
}
