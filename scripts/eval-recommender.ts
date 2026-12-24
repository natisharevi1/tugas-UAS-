// ============================================================================
// EVALUASI OFFLINE MESIN REKOMENDASI (npm run eval)
// Membandingkan model cosine similarity vs baseline "filter lalu populer".
// Data uji: data/eval_profiles.json (60 profil dummy + label relevan dummy).
// Label relevan = produk yang lolos filter wajib DAN menargetkan >= 1 keluhan
// yang dipilih profil (lihat docs/DESIGN.md §8.5).
// Skrip ini memakai fungsi `recommend` yang SAMA dengan API (src/lib/recommender.ts).
// ============================================================================

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { passesHardFilter, recommend } from "../src/lib/recommender";
import type { Product, QuizAnswers } from "../src/lib/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

type EvalProfile = {
  id: string;
  label: string;
  quiz: QuizAnswers;
  relevant_product_ids: number[];
};

type Metrics = { precision: number; recall: number };

function evaluateTop3(topIds: number[], relevantIds: number[]): Metrics {
  const relevant = new Set(relevantIds);
  const hits = topIds.filter((id) => relevant.has(id)).length;
  return {
    precision: hits / 3,
    recall: relevant.size === 0 ? 0 : hits / relevant.size,
  };
}

/** Baseline non-AI: filter wajib yang sama, lalu urutkan berdasarkan popularitas. */
function baselineTop3(products: Product[], quiz: QuizAnswers): number[] {
  return products
    .filter((product) => passesHardFilter(product, quiz))
    .sort((a, b) => b.popularity - a.popularity || a.id - b.id)
    .slice(0, 3)
    .map((product) => product.id);
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

async function main() {
  const rawProducts = JSON.parse(
    await readFile(path.join(root, "data", "products.json"), "utf8"),
  ) as Omit<Product, "is_active">[];
  const products: Product[] = rawProducts.map((product) => ({ ...product, is_active: true }));

  const profiles = JSON.parse(
    await readFile(path.join(root, "data", "eval_profiles.json"), "utf8"),
  ) as EvalProfile[];

  if (profiles.length !== 60) {
    console.warn(`[peringatan] jumlah profil = ${profiles.length}, rencana 60.`);
  }

  const rows: {
    id: string;
    skin: string;
    mode: string;
    modelTop: number[];
    baseTop: number[];
    model: Metrics;
    base: Metrics;
    hardFilterPass: boolean;
  }[] = [];

  let fallbackCount = 0;
  let totalItems = 0;
  let totalItemsPassing = 0;

  for (const profile of profiles) {
    const result = recommend(products, profile.quiz, 3);
    if (result.mode === "popular_fallback") fallbackCount += 1;

    const modelTop = result.items.map((item) => item.product.id);
    const baseTop = baselineTop3(products, profile.quiz);

    // Cek independen: semua produk yang dikembalikan model harus lolos filter wajib.
    for (const item of result.items) {
      totalItems += 1;
      if (passesHardFilter(item.product, profile.quiz)) totalItemsPassing += 1;
    }

    rows.push({
      id: profile.id,
      skin: profile.quiz.skin_type,
      mode: result.mode,
      modelTop,
      baseTop,
      model: evaluateTop3(modelTop, profile.relevant_product_ids),
      base: evaluateTop3(baseTop, profile.relevant_product_ids),
      hardFilterPass: result.items.every((item) => passesHardFilter(item.product, profile.quiz)),
    });
  }

  const modelPrecision = average(rows.map((row) => row.model.precision));
  const modelRecall = average(rows.map((row) => row.model.recall));
  const basePrecision = average(rows.map((row) => row.base.precision));
  const baseRecall = average(rows.map((row) => row.base.recall));
  const hardFilterRate = totalItems === 0 ? 0 : (totalItemsPassing / totalItems) * 100;
  const allRowsPass = rows.every((row) => row.hardFilterPass);

  const fmt = (value: number) => value.toFixed(3);

  console.log("================================================================");
  console.log(" EVALUASI SKINMATCH — MODEL COSINE VS BASELINE POPULARITAS");
  console.log("================================================================");
  console.log(`Jumlah profil uji     : ${profiles.length} (data dummy)`);
  console.log(`Jumlah produk katalog : ${products.length} (data dummy)`);
  console.log("");

  console.log("--- Ringkasan keseluruhan ---");
  console.log(
    `Model (cosine)      precision@3 = ${fmt(modelPrecision)}   recall@3 = ${fmt(modelRecall)}   hard-filter pass = ${hardFilterRate.toFixed(1)}%`,
  );
  console.log(
    `Baseline (populer)  precision@3 = ${fmt(basePrecision)}   recall@3 = ${fmt(baseRecall)}`,
  );
  console.log(`Fallback (popular_fallback): ${fallbackCount} dari ${profiles.length} profil`);
  console.log(`Semua item lolos hard filter di tiap profil: ${allRowsPass ? "YA" : "TIDAK"}`);
  console.log("");

  // Ringkasan per jenis kulit
  const skins = [...new Set(rows.map((row) => row.skin))];
  console.log("--- Ringkasan per jenis kulit ---");
  console.log("jenis kulit     n   model P@3   base P@3   model R@3   base R@3");
  for (const skin of skins) {
    const subset = rows.filter((row) => row.skin === skin);
    console.log(
      `${skin.padEnd(14)} ${String(subset.length).padStart(2)}   ${fmt(average(subset.map((r) => r.model.precision))).padStart(8)}   ${fmt(average(subset.map((r) => r.base.precision))).padStart(8)}   ${fmt(average(subset.map((r) => r.model.recall))).padStart(8)}   ${fmt(average(subset.map((r) => r.base.recall))).padStart(8)}`,
    );
  }
  console.log("");

  // Pemeriksaan target (dilaporkan apa adanya, tidak mengubah angka)
  const targetMet = modelPrecision >= 0.8;
  const beatsBaseline = modelPrecision > basePrecision;
  console.log("--- Pemeriksaan target (rencana di DESIGN §8.5) ---");
  console.log(`Target precision@3 >= 0.80 : ${fmt(modelPrecision)} -> ${targetMet ? "TERCAPAI" : "BELUM TERCAPAI"}`);
  console.log(`Model > baseline           : ${fmt(modelPrecision)} vs ${fmt(basePrecision)} -> ${beatsBaseline ? "YA" : "TIDAK"}`);
  console.log("");

  // Detail per profil
  console.log("--- Detail per profil ---");
  console.log("id    kulit         mode               top3 model      P@3   top3 baseline   P@3");
  for (const row of rows) {
    console.log(
      `${row.id.padEnd(5)} ${row.skin.padEnd(13)} ${row.mode.padEnd(18)} ${JSON.stringify(row.modelTop).padEnd(15)} ${fmt(row.model.precision)} ${JSON.stringify(row.baseTop).padEnd(15)} ${fmt(row.base.precision)}`,
    );
  }

  console.log("");
  console.log("Catatan: label relevan dibuat dari atribut produk dummy yang sama (ground truth dummy),");
  console.log("sehingga evaluasi ini mengukur konsistensi internal sistem, bukan kepuasan pengguna nyata.");

  if (!allRowsPass) {
    console.error("[GAGAL] Ada produk rekomendasi yang tidak lolos filter wajib.");
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("[gagal] eval:", error);
  process.exitCode = 1;
});
