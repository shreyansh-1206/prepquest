'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { AnswerRecord } from '@/lib/supabase/types';

export interface SubmitQuizPayload {
  quizId: string;
  answers: AnswerRecord[];
  timeTaken: number; // seconds
}

export async function submitQuizAttempt(payload: SubmitQuizPayload) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated', data: null };

  // Fetch quiz for rewards
  const { data: quiz } = await supabase.from('quizzes').select('xp_reward, coin_reward, passing_score').eq('id', payload.quizId).single();
  if (!quiz) return { error: 'Quiz not found', data: null };

  // Calculate score
  const correctCount = payload.answers.filter(a => a.is_correct).length;
  const score = Math.round((correctCount / payload.answers.length) * 100);

  const passed = score >= quiz.passing_score;
  const xpEarned = passed ? quiz.xp_reward : Math.floor(quiz.xp_reward * 0.3);
  const coinsEarned = passed ? quiz.coin_reward : Math.floor(quiz.coin_reward * 0.2);

  // Insert attempt
  const { data: attempt, error: attemptError } = await supabase.from('quiz_attempts').insert({
    quiz_id: payload.quizId,
    student_id: user.id,
    score,
    answers: payload.answers,
    time_taken: payload.timeTaken,
    xp_earned: xpEarned,
    coins_earned: coinsEarned,
  }).select().single();

  if (attemptError) return { error: attemptError.message, data: null };

  // Update profile XP, coins, last_active
  const { data: profile } = await supabase.from('profiles').select('xp, level, coins, streak').eq('id', user.id).single();
  if (profile) {
    const newXP = profile.xp + xpEarned;
    const newCoins = profile.coins + coinsEarned;
    // Simple level calculation: every 500 XP = 1 level
    const newLevel = Math.max(1, Math.floor(newXP / 500) + 1);

    await supabase.from('profiles').update({
      xp: newXP,
      coins: newCoins,
      level: newLevel,
      last_active: new Date().toISOString(),
    }).eq('id', user.id);
  }

  revalidatePath('/dashboard');
  revalidatePath(`/quiz/${payload.quizId}`);

  return { error: null, data: { attempt, score, passed, xpEarned, coinsEarned } };
}

export async function seedQuestionsFromMockData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (!['admin', 'super_admin'].includes(profile?.role ?? '')) return { error: 'Unauthorized' };

  // Import mock questions into the DB (run once to seed)
  const { questionBank } = await import('@/lib/mock-data/questions');
  const { quizzes: mockQuizzes } = await import('@/lib/mock-data/questions');

  const questionsToInsert = questionBank.map(q => ({
    text: q.text,
    options: q.options,
    correct_answer: q.correctAnswer,
    explanation: q.explanation,
    difficulty: q.difficulty,
    category: q.category,
    company: q.company,
    xp_reward: q.xpReward,
    coin_reward: q.coinReward,
    status: 'active' as const,
    created_by: user.id,
  }));

  const { error: qError } = await supabase.from('questions').upsert(questionsToInsert, { onConflict: 'text' });
  if (qError) return { error: qError.message };

  return { error: null };
}
