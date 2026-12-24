"use client";

import { useEffect, useState } from "react";
import { DEFAULT_QUIZ_QUESTIONS, type QuizQuestion } from "./quiz-config";

/**
 * Mengambil pertanyaan kuesioner terbaru (dikelola admin).
 * Selama dimuat / bila gagal, dipakai pertanyaan bawaan agar halaman tetap tampil.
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
        // Diamkan: pertanyaan bawaan sudah tampil.
      });
    return () => {
      active = false;
    };
  }, []);

  return questions;
}
