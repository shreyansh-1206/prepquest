'use client';
import { useEffect } from 'react';

export interface QuizDraft {
  quizId: string;
  selectedAnswers: (number | null)[];
  markedForReview: number[];
  timeLeft: number;
  ts: number;
}

export const draftKey = (id: string) => `pq_draft_${id}`;

export function saveDraft(draft: QuizDraft) {
  try { localStorage.setItem(draftKey(draft.quizId), JSON.stringify(draft)); } catch {}
}

export function loadDraft(quizId: string, expectedLength: number): QuizDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(quizId));
    if (!raw) return null;
    const d: QuizDraft = JSON.parse(raw);
    if (Date.now() - d.ts > 86400000) { clearDraft(quizId); return null; }
    if (d.selectedAnswers.length !== expectedLength) return null;
    return d;
  } catch { return null; }
}

export function clearDraft(quizId: string) {
  try { localStorage.removeItem(draftKey(quizId)); } catch {}
}
