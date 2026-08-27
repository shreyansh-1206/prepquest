'use server';

import { createClient, createServiceClient } from '@/lib/supabase/server';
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

export async function getQuizAnalyticsDetails(quizId: string) {
  const serviceClient = await createServiceClient();
  
  // 1. Parallelize fetching Quiz, Attempts, and Quiz Questions in 1 round trip
  const [quizRes, attemptsRes, qqRes] = await Promise.all([
    serviceClient
      .from('quizzes')
      .select('*, quiz_questions(count)')
      .eq('id', quizId)
      .maybeSingle(),

    serviceClient
      .from('quiz_attempts')
      .select('*')
      .eq('quiz_id', quizId)
      .order('score', { ascending: false })
      .order('time_taken', { ascending: true }),

    serviceClient
      .from('quiz_questions')
      .select('sort_order, questions(id, text, options, correct_answer, difficulty)')
      .eq('quiz_id', quizId)
      .order('sort_order', { ascending: true }),
  ]);

  const quiz = quizRes.data;
  const rawAttempts = attemptsRes.data || [];
  const qqData = qqRes.data || [];

  // Parse questions early
  const questions = (qqData ?? [])
    .map((qq: any) => qq.questions)
    .filter(Boolean)
    .map((q: any, idx: number) => ({
      ...q,
      qNum: idx + 1,
    }));

  if (!rawAttempts || rawAttempts.length === 0) {
    return { quiz, attempts: [], questions, questionStats: [] };
  }

  // 2. Collect unique student_ids & batch fetch profiles
  const studentIds = Array.from(new Set(rawAttempts.map((a: any) => a.student_id).filter(Boolean)));
  
  const { data: profs } = await serviceClient
    .from('profiles')
    .select('id, full_name, email, roll_no')
    .in('id', studentIds);

  const profileMap = new Map<string, any>();
  if (profs) {
    profs.forEach((p: any) => profileMap.set(p.id, p));
  }

  // 3. Resolve missing profiles in PARALLEL via Promise.all
  const missingStudentIds = studentIds.filter(sId => {
    const p = profileMap.get(sId);
    return !p || !p.full_name || !p.email;
  });

  if (missingStudentIds.length > 0) {
    await Promise.all(
      missingStudentIds.map(async (sId) => {
        try {
          const { data: userData } = await serviceClient.auth.admin.getUserById(sId);
          if (userData?.user) {
            const u = userData.user;
            const userEmail = u.email || '';
            let userFullName = u.user_metadata?.full_name || u.user_metadata?.name || '';
            
            if (!userFullName && userEmail) {
              const handle = userEmail.split('@')[0];
              userFullName = handle.split('.').map((part: string) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
            }

            if (!userFullName) userFullName = `User (${sId.slice(0, 8)})`;

            const profileObj = {
              id: sId,
              full_name: userFullName,
              email: userEmail,
              roll_no: profileMap.get(sId)?.roll_no || '—',
            };
            
            profileMap.set(sId, profileObj);

            // Non-blocking background repair
            serviceClient.from('profiles').upsert({
              id: sId,
              email: userEmail,
              full_name: userFullName,
              updated_at: new Date().toISOString(),
            }, { onConflict: 'id' }).then(() => {});
          }
        } catch (err) {
          console.error('Error fetching user by ID from auth.users:', err);
        }
      })
    );
  }

  // 4. Compute per-question stats from attempt answers
  const qStatsMap = new Map<string, {
    qNum: number;
    text: string;
    options: string[];
    correct_answer: number;
    difficulty: string;
    totalAttempted: number;
    correctCount: number;
    wrongCount: number;
    skippedCount: number;
    optionCounts: number[];
  }>();

  for (const q of questions) {
    qStatsMap.set(q.id, {
      qNum: q.qNum,
      text: q.text,
      options: q.options ?? [],
      correct_answer: q.correct_answer,
      difficulty: q.difficulty ?? 'medium',
      totalAttempted: 0,
      correctCount: 0,
      wrongCount: 0,
      skippedCount: 0,
      optionCounts: Array(q.options?.length ?? 4).fill(0),
    });
  }

  for (const q of questions) {
    const stat = qStatsMap.get(q.id);
    if (!stat) continue;

    for (const attempt of rawAttempts) {
      const answers: any[] = Array.isArray(attempt.answers) ? attempt.answers : [];
      const ans = answers.find((a: any) => 
        a.question_id === q.id || 
        (a.question_text && q.text && a.question_text.trim().toLowerCase() === q.text.trim().toLowerCase())
      );

      if (!ans || ans.selected_index === undefined || ans.selected_index === null || ans.selected_index < 0) {
        stat.skippedCount++;
      } else {
        stat.totalAttempted++;
        const selIdx = Number(ans.selected_index);
        if (selIdx >= 0 && selIdx < stat.optionCounts.length) {
          stat.optionCounts[selIdx]++;
        }

        const isCorrect = ans.is_correct ?? (selIdx === q.correct_answer);
        if (isCorrect) {
          stat.correctCount++;
        } else {
          stat.wrongCount++;
        }
      }
    }
  }

  const questionStats = Array.from(qStatsMap.values()).sort((a, b) => a.qNum - b.qNum);

  // 5. Merge attempts with rich profile data
  const mergedAttempts = rawAttempts.map((a: any) => {
    const prof = profileMap.get(a.student_id);
    let name = prof?.full_name?.trim();
    let email = prof?.email?.trim();

    if (!name && email) {
      const handle = email.split('@')[0];
      name = handle.split('.').map((part: string) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
    }

    if (!name) {
      name = a.student_id ? `User (${a.student_id.slice(0, 8)})` : 'Student';
    }

    return {
      id: a.id,
      student_id: a.student_id,
      score: a.score,
      xp_earned: a.xp_earned || 0,
      time_taken: a.time_taken || 0,
      completed_at: a.completed_at,
      violation_count: a.violation_count || 0,
      answers: Array.isArray(a.answers) ? a.answers : [],
      profiles: {
        id: a.student_id,
        full_name: name,
        email: email || '—',
        roll_no: prof?.roll_no || '—',
      },
    };
  });

  return { quiz, attempts: mergedAttempts, questions, questionStats };
}

export async function resetStudentQuizAttempt(attemptId?: string, studentId?: string, quizId?: string) {
  const serviceClient = await createServiceClient();
  
  let joinCode: string | null = null;
  if (quizId) {
    const { data: q } = await serviceClient
      .from('quizzes')
      .select('join_code')
      .eq('id', quizId)
      .maybeSingle();
    if (q?.join_code) joinCode = q.join_code;
  }

  let error = null;

  if (attemptId) {
    const { data: att } = await serviceClient
      .from('quiz_attempts')
      .select('student_id, quiz_id')
      .eq('id', attemptId)
      .maybeSingle();

    if (att?.student_id && !studentId) studentId = att.student_id;
    if (att?.quiz_id && !quizId) quizId = att.quiz_id;

    const { error: err1 } = await serviceClient
      .from('quiz_attempts')
      .delete()
      .eq('id', attemptId);
    if (err1) error = err1;
  }

  if (studentId) {
    const targetQuizIds: string[] = [];
    if (quizId) targetQuizIds.push(quizId);
    if (joinCode && !targetQuizIds.includes(joinCode)) targetQuizIds.push(joinCode);

    if (targetQuizIds.length > 0) {
      const { error: err2 } = await serviceClient
        .from('quiz_attempts')
        .delete()
        .eq('student_id', studentId)
        .in('quiz_id', targetQuizIds);
      if (err2) error = err2;
    }
  }

  revalidatePath('/admin/users');
  revalidatePath('/admin/quizzes');
  revalidatePath('/admin/quizzes/[id]/analytics', 'page');
  return { success: true, error: null };
}
