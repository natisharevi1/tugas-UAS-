"use client";

import { useEffect, useState } from "react";
import { DEFAULT_QUIZ_QUESTIONS, type QuizQuestion } from "./quiz-config";

/**
 * Mengambil teks kuesioner terbaru (bisa diubah admin).
 * Selama dimuat / bila gagal, dipakai teks bawaan supaya halaman tetap tampil.
 */
export function useQuizQuestions(): QuizQuestion[] {
  const [questions, setQuestions] = useState<QuizQuestion[]>(DEFAULT_QUIZ_QUESTIONS);

  useEffect(() => {
    let active = true;
    fetch("/api/quiz-questions", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        const body = (await res.json().catch(() => ({}))) as { questions?: QuizQuestion[] };
        return body.questions ?? null;
      })
      .then((list) => {
        if (active && list && list.length > 0) setQuestions(list);
      })
      .catch(() => {
        // Diamkan: teks bawaan sudah tampil.
      });
    return () => {
      active = false;
    };
  }, []);

  return questions;
}
