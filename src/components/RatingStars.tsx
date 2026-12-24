"use client";

import { useState } from "react";

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-6 w-6 transition ${filled ? "text-gold" : "text-[#d8cbbb]"}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.5l2.94 6.06 6.68.86-4.9 4.62 1.24 6.61L12 17.42l-5.96 3.23 1.24-6.61-4.9-4.62 6.68-.86L12 2.5z" />
    </svg>
  );
}

export default function RatingStars({
  assessmentId,
  productId,
  initialRating,
  readOnly = false,
}: {
  assessmentId: number;
  productId: number;
  initialRating: number | null;
  readOnly?: boolean;
}) {
  const [rating, setRating] = useState(initialRating ?? 0);
  const [hover, setHover] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function submit(value: number) {
    if (readOnly || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessment_id: assessmentId, product_id: productId, rating: value }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "error", text: data.error ?? "Gagal menyimpan rating." });
        return;
      }
      setRating(value);
      setMessage({ type: "success", text: "Terima kasih! Rating Anda tersimpan." });
    } catch {
      setMessage({ type: "error", text: "Tidak dapat terhubung ke server. Coba lagi." });
    } finally {
      setSaving(false);
    }
  }

  const shown = hover || rating;

  return (
    <div className="mt-4 border-t border-[#f0e6da] pt-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          {rating > 0 ? `Rating Anda: ${rating}/5` : "Beri rating produk ini"}
        </span>
        {saving && <span className="text-xs text-stone-500">Menyimpan...</span>}
      </div>
      <div className="mt-1 flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            disabled={readOnly || saving}
            aria-label={`Beri ${value} bintang`}
            aria-pressed={rating === value}
            onMouseEnter={() => !readOnly && setHover(value)}
            onFocus={() => !readOnly && setHover(value)}
            onClick={() => submit(value)}
            className={`rounded-md p-0.5 ${readOnly ? "cursor-default" : "hover:scale-110 transition"}`}
          >
            <StarIcon filled={value <= shown} />
          </button>
        ))}
      </div>
      {readOnly && (
        <p className="mt-1 text-xs text-stone-500">
          {rating > 0 ? "Penilaian milik pemilik kuesioner." : "Belum ada penilaian."}
        </p>
      )}
      {message && (
        <p className={`mt-1 text-xs ${message.type === "success" ? "text-[#285433]" : "text-[#8a1c14]"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
