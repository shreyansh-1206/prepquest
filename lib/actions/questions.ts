'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { Question } from '@/lib/supabase/types';

type QuestionInsert = Omit<Question, 'id' | 'created_at' | 'updated_at'>;

export async function createQuestion(data: Partial<QuestionInsert>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated', data: null };

  const { data: q, error } = await supabase.from('questions').insert({
    text: data.text ?? '',
    options: data.options ?? [],
    correct_answer: data.correct_answer ?? 0,
    explanation: data.explanation ?? '',
    difficulty: data.difficulty ?? 'medium',
    category: data.category ? data.category.toLowerCase() : 'verbal',
    domain: data.domain ?? 'Quantitative Aptitude',
    subject: data.subject ?? 'General',
    topic: data.topic ?? 'General',
    company: data.company ? data.company.toLowerCase() : 'general',
    source: data.source ?? 'Manual Creation',
    status: data.status ?? 'active',
    tags: data.tags ?? [],
    created_by: user.id,
  }).select().single();

  if (error) return { error: error.message, data: null };
  revalidatePath('/admin/questions');
  revalidatePath('/practice');
  return { error: null, data: q };
}

export async function updateQuestion(id: string, data: Partial<QuestionInsert>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated', data: null };

  const formattedData = { ...data };
  if (formattedData.category) formattedData.category = formattedData.category.toLowerCase();
  if (formattedData.company) formattedData.company = formattedData.company.toLowerCase();

  const { data: q, error } = await supabase.from('questions').update({ ...formattedData, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) return { error: error.message, data: null };
  revalidatePath('/admin/questions');
  revalidatePath('/practice');
  return { error: null, data: q };
}

export async function deleteQuestion(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('questions').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/questions');
  revalidatePath('/practice');
  return { error: null };
}

export async function bulkApproveExtractedQuestions(extractedIds: string[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated', questionIds: [] as string[] };

  // Get the extracted question data
  const { data: extracted } = await supabase.from('extracted_questions').select('*').in('id', extractedIds);
  if (!extracted || extracted.length === 0) return { error: 'No questions found', questionIds: [] as string[] };

  // Build questions to insert
  const questionsToInsert = extracted.map(eq => ({
    ...eq.question_data,
    company: eq.question_data.company ? eq.question_data.company.toLowerCase() : 'general',
    category: eq.question_data.category ? eq.question_data.category.toLowerCase() : 'verbal',
    domain: eq.question_data.domain ?? 'Quantitative Aptitude',
    subject: eq.question_data.subject ?? 'General',
    topic: eq.question_data.topic ?? 'General',
    source: 'AI Document Upload',
    status: 'active' as const,
    created_by: user.id,
  }));

  // Attempt insert — ignore errors (questions may already exist from a prior "Save" click)
  const { data: insertedQs } = await supabase.from('questions').insert(questionsToInsert).select('id');

  // Resolve question IDs: use insert result if available,
  // otherwise fall back to a text-based lookup for already-existing questions
  let questionIds: string[] = (insertedQs ?? []).map((q: { id: string }) => q.id);

  if (questionIds.length === 0) {
    // Fallback: find questions matching the extracted texts (handles re-saves)
    const texts: string[] = questionsToInsert.map(q => q.text).filter(Boolean);
    if (texts.length > 0) {
      const { data: existing } = await supabase
        .from('questions')
        .select('id, text, created_at')
        .in('text', texts)
        .order('created_at', { ascending: false });

      // Match each item in questionsToInsert to 1 distinct question ID
      const ids: string[] = [];
      const usedIds = new Set<string>();

      for (const qToIns of questionsToInsert) {
        const match = (existing ?? []).find(e => e.text === qToIns.text && !usedIds.has(e.id));
        if (match) {
          ids.push(match.id);
          usedIds.add(match.id);
        }
      }
      questionIds = ids;
    }
  }

  // Mark extracted questions as approved
  await supabase.from('extracted_questions').update({
    status: 'approved',
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
  }).in('id', extractedIds);

  revalidatePath('/admin/questions');
  revalidatePath('/admin/upload');
  revalidatePath('/practice');
  return { error: null, questionIds };
}

export async function createQuiz(data: {
  title: string;
  description?: string;
  category: string;
  company: string;
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number;
  passing_score: number;
  xp_reward?: number;
  coin_reward?: number;
  branch?: string;
  semester?: number;
  section?: string;
  faculty_name?: string | null;
  marks_per_question?: number;
  negative_marking?: number;
  auto_submit?: boolean;
  shuffle_questions?: boolean;
  shuffle_options?: boolean;
  class_id?: string | null;
  join_code?: string;
  scheduled_at?: string | null;
  deadline?: string | null;
  questionIds: string[];
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated', data: null };

  const { questionIds, ...quizData } = data;
  const cleanJoinCode = quizData.join_code || Math.floor(100000 + Math.random() * 900000).toString();

  const { data: quiz, error } = await supabase.from('quizzes').insert({
    ...quizData,
    join_code: cleanJoinCode,
    company: quizData.company ? quizData.company.toLowerCase() : 'general',
    category: quizData.category ? quizData.category.toLowerCase() : 'mixed',
    status: 'active',
    created_by: user.id,
  }).select().single();

  if (error) return { error: error.message, data: null };

  // Link questions
  if (questionIds.length > 0) {
    const links = questionIds.map((qId, idx) => ({
      quiz_id: quiz.id,
      question_id: qId,
      sort_order: idx,
    }));
    await supabase.from('quiz_questions').insert(links);
  }

  // Notify students in the class
  if (data.class_id) {
    const { data: members } = await supabase.from('class_members').select('student_id').eq('class_id', data.class_id);
    if (members && members.length > 0) {
      const notifications = members.map(m => ({
        user_id: m.student_id,
        title: '📋 New Assessment Assigned',
        body: `"${data.title}" is now available. ${data.deadline ? `Deadline: ${new Date(data.deadline).toLocaleDateString()}` : ''}`,
        type: 'test' as const,
        action_url: `/quiz/${quiz.id}`,
      }));
      await supabase.from('notifications').insert(notifications);
    }
  }

  revalidatePath('/admin/quizzes');
  return { error: null, data: quiz };
}

export async function updateQuiz(id: string, data: Partial<{
  title: string;
  description?: string;
  duration: number;
  passing_score: number;
  status: 'active' | 'draft';
  branch?: string;
  semester?: number;
  section?: string;
  faculty_name?: string | null;
  marks_per_question?: number;
  negative_marking?: number;
  auto_submit?: boolean;
  shuffle_questions?: boolean;
  shuffle_options?: boolean;
  join_code?: string;
  questionIds: string[];
}>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { questionIds, ...quizData } = data;

  // 1. Update Quiz Metadata
  const { error: quizError } = await supabase
    .from('quizzes')
    .update({
      ...quizData,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (quizError) return { error: quizError.message };

  // 2. Refresh Question Links if provided
  if (questionIds && questionIds.length >= 0) {
    await supabase.from('quiz_questions').delete().eq('quiz_id', id);

    if (questionIds.length > 0) {
      const links = questionIds.map((qId, idx) => ({
        quiz_id: id,
        question_id: qId,
        sort_order: idx,
      }));
      await supabase.from('quiz_questions').insert(links);
    }
  }

  revalidatePath('/admin/quizzes');
  revalidatePath(`/admin/test-builder?id=${id}`);
  return { error: null };
}
