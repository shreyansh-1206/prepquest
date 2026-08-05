export type Role = 'student' | 'admin' | 'super_admin';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: Role;
  xp: number;
  level: number;
  coins: number;
  streak: number;
  longest_streak: number;
  hearts: number;
  max_hearts: number;
  target_companies: string[];
  prep_types: string[];
  daily_goal: number;
  daily_minutes_spent: number;
  onboarding_complete: boolean;
  last_streak_update: string;
  last_active: string;
  created_at: string;
}

export interface Class {
  id: string;
  name: string;
  invite_code: string;
  admin_id: string;
  created_at: string;
}

export interface ClassMember {
  id: string;
  class_id: string;
  student_id: string;
  joined_at: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correct_answer: number;
  explanation: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  domain?: string;
  subject?: string;
  topic?: string;
  company: string;
  source?: string;
  xp_reward?: number;
  coin_reward?: number;
  status: 'active' | 'draft' | 'archived';
  tags: string[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string | null;
  category: string;
  company: string;
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number;
  passing_score: number;
  xp_reward?: number;
  coin_reward?: number;
  status: 'active' | 'draft' | 'archived';
  class_id: string | null;
  is_live?: boolean;
  join_code?: string | null;
  branch?: string;
  semester?: number;
  section?: string;
  faculty_name?: string | null;
  marks_per_question?: number;
  negative_marking?: number;
  auto_submit?: boolean;
  shuffle_questions?: boolean;
  shuffle_options?: boolean;
  selection_mode?: 'manual' | 'random';
  scheduled_at: string | null;
  deadline: string | null;
  created_by: string | null;
  created_at: string;
  // joined from quiz_questions
  question_count?: number;
  // joined from quiz_attempts (current user)
  best_score?: number;
  attempts?: number;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  score: number;
  answers: AnswerRecord[];
  time_taken: number;
  xp_earned: number;
  coins_earned: number;
  completed_at: string;
}

export interface AnswerRecord {
  question_id: string;
  selected: number;
  correct: number;
  is_correct: boolean;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  type: 'info' | 'achievement' | 'test' | 'streak' | 'system';
  action_url: string | null;
  read: boolean;
  created_at: string;
}

export interface UploadedFile {
  id: string;
  filename: string;
  storage_path: string;
  file_type: string;
  status: 'processing' | 'done' | 'error';
  admin_id: string;
  created_at: string;
}

export interface ExtractedQuestion {
  id: string;
  file_id: string;
  question_data: Partial<Question>;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile };
      classes: { Row: Class };
      class_members: { Row: ClassMember };
      questions: { Row: Question };
      quizzes: { Row: Quiz };
      quiz_attempts: { Row: QuizAttempt };
      notifications: { Row: Notification };
      uploaded_files: { Row: UploadedFile };
      extracted_questions: { Row: ExtractedQuestion };
    };
  };
};
