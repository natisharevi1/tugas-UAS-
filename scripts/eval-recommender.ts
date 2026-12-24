// ============================================================================
// EVALUASI OFFLINE MESIN REKOMENDASI (npm run eval)
// Membandingkan aturan berbobot (rule-based) vs baseline "filter lalu populer".
//
// Data uji dibuat otomatis dari katalog & pertanyaan kuesioner saat ini:
// setiap kombinasi jenis kulit Ã— kebutuhan utama menjadi satu profil dummy.
// Label relevan = produk yang cocok untuk jenis kulit DAN kebutuhan tersebut.
//
// Skrip ini memakai fungsi `recommend` yang SAMA dengan API (src/lib/recommender.ts),
// jadi hasilnya mencerminkan perilaku aplikasi, bukan salinan logika.
// ============================================================================

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deriveProfile, type QuizQuestion } from "../src/lib/quiz-config";
import { passesHardFilter, recommend } from "../src/lib/recommender";
import type { AnswerMap, Product, RecommendationRule } from "../src/lib/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

type EvalProfile = {
  id: string;
  label: string;
  answers: AnswerMap;
  relevant_ids: number[];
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
function baselineTop3(products: Product[], profile: ReturnType<typeof deriveProfile>): number[] {
  return products
    .filter((product) => passesHardFilter(product, profile))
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
  ) as Product[];
  const products: Product[] = rawProducts.map((product) => ({
    ...product,
    is_active: product.is_active ?? true,
  }));

  const questions = JSON.parse(
    await readFile(path.join(root, "data", "quiz-questions.json"), "utf8"),
  ) as QuizQuestion[];

  // Aturan bonus yang sama dengan seed database (dipakai aplikasi saat menghitung).
  const rules = JSON.parse(
    await readFile(path.join(root, "data", "recommendation-rules.json"), "utf8"),
  ) as RecommendationRule[];
  for (const rule of rules) {
    rule.is_active = rule.is_active ?? true;
  }

  const skinValues = questions
    .filter((question) => question.is_active && question.dimension === "skin_type")
    .flatMap((question) => question.options.map((option) => option.value));
  const needValues = questions
    .filter((question) => question.is_active && question.dimension === "need")
    .flatMap((question) => question.options.map((option) => option.value));

  if (skinValues.length === 0 || needValues.length === 0) {
    throw new Error("Pertanyaan jenis kulit / kebutuhan tidak ditemukan di data kuesioner.");
  }

  // Susun profil dummy: setiap pasangan jenis kulit Ã— kebutuhan utama.
  const profiles: EvalProfile[] = [];
  for (const skin of skinValues) {
    for (const need of needValues) {
      const answers: AnswerMap = {
        skin_type: skin,
        concerns: [],
        need,
        texture_pref: "any",
      };
      const relevant = products.filter(
        (product) =>
          product.is_active &&
          product.skin_types.includes(skin as Product["skin_types"][number]) &&
          product.needs.includes(need as Product["needs"][number]),
      );
      profiles.push({
        id: `${skin}-${need}`,
        label: `Kulit ${skin}, kebutuhan ${need}`,
        answers,
        relevant_ids: relevant.map((product) => product.id),
      });
    }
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
  let deterministic = true;
  let skipped = 0;

  for (const profile of profiles) {
    // Kombinasi yang tidak punya produk relevan di katalog tidak bisa dinilai;
    // lewati dan laporkan jumlahnya secara jujur.
    if (profile.relevant_ids.length === 0) {
      skipped += 1;
      continue;
    }

    const profileData = deriveProfile(profile.answers, questions);
    const result = recommend(products, profile.answers, questions, 3, rules);
    if (result.mode === "popular_fallback") fallbackCount += 1;

    // Uji determinisme: jawaban yang sama harus menghasilkan urutan yang sama.
    const repeat = recommend(products, profile.answers, questions, 3, rules);
    const resultIds = result.items.map((item) => item.product.id).join(",");
    const repeatIds = repeat.items.map((item) => item.product.id).join(",");
    if (resultIds !== repeatIds) deterministic = false;

    const modelTop = result.items.map((item) => item.product.id);
    const baseTop = baselineTop3(products, profileData);

    // Cek independen: semua produk yang dikembalikan model harus lolos filter wajib.
    for (const item of result.items) {
      totalItems += 1;
      if (passesHardFilter(item.product, profileData)) totalItemsPassing += 1;
    }

    rows.push({
      id: profile.id,
      skin: profile.answers.skin_type as string,
      mode: result.mode,
      modelTop,
      baseTop,
      model: evaluateTop3(modelTop, profile.relevant_ids),
      base: evaluateTop3(baseTop, profile.relevant_ids),
      hardFilterPass: result.items.every((item) => passesHardFilter(item.product, profileData)),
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
  console.log(" EVALUASI SKINMATCH â€” ATURAN BERBOBOT VS BASELINE POPULARITAS");
  console.log("================================================================");
  console.log(`Jumlah profil uji     : ${profiles.length} (data dummy kombinasi kuesioner)`);
  console.log(`Jumlah produk katalog : ${products.length} (data dummy)`);
  console.log(`Jumlah aturan bonus   : ${rules.length} (dari data/recommendation-rules.json)`);
  console.log(
    `Profil dinilai         : ${profiles.length - skipped} (${skipped} kombinasi dilewati karena tidak ada produk relevan)`,
  );
  console.log("");

  console.log("--- Ringkasan keseluruhan ---");
  console.log(
    `Model (rule-based)  precision@3 = ${fmt(modelPrecision)}   recall@3 = ${fmt(modelRecall)}   hard-filter pass = ${hardFilterRate.toFixed(1)}%`,
  );
  console.log(
    `Baseline (populer)  precision@3 = ${fmt(basePrecision)}   recall@3 = ${fmt(baseRecall)}`,
  );
  console.log(`Fallback (popular_fallback): ${fallbackCount} dari ${rows.length} profil`);
  console.log(`Semua item lolos hard filter di tiap profil: ${allRowsPass ? "YA" : "TIDAK"}`);
  console.log(`Hasil deterministik (dua kali jalan sama): ${deterministic ? "YA" : "TIDAK"}`);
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
  console.log("--- Pemeriksaan target ---");
  console.log(
    `Target precision@3 >= 0.80 : ${fmt(modelPrecision)} -> ${targetMet ? "TERCAPAI" : "BELUM TERCAPAI"}`,
  );
  console.log(
    `Model > baseline           : ${fmt(modelPrecision)} vs ${fmt(basePrecision)} -> ${beatsBaseline ? "YA" : "TIDAK"}`,
  );
  console.log("");

  // Detail per profil
  console.log("--- Detail per profil ---");
  console.log("id                    mode               top3 model      P@3   top3 baseline   P@3");
  for (const row of rows) {
    console.log(
      `${row.id.padEnd(21)} ${row.mode.padEnd(18)} ${JSON.stringify(row.modelTop).padEnd(15)} ${fmt(row.model.precision)} ${JSON.stringify(row.baseTop).padEnd(15)} ${fmt(row.base.precision)}`,
    );
  }

  console.log("");
  console.log("Catatan: label relevan dibuat dari atribut produk dummy yang sama (ground truth dummy),");
  console.log("sehingga evaluasi ini mengukur konsistensi internal sistem, bukan kepuasan pengguna nyata.");

  if (!allRowsPass || !deterministic) {
    console.error("[GAGAL] Ada item yang tidak lolos filter wajib atau hasil tidak deterministik.");
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("[gagal] eval:", error);
  process.exitCode = 1;
});
