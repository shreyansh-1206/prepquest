-- ============================================================
-- PrepQuest Master Database Setup (Consolidated & Fixed)
-- ============================================================
-- This script fixes RLS infinite recursion errors and unites 
-- gamification, classroom, and quiz features into one schema.
-- ============================================================

-- 0. Extensions
create extension if not exists "uuid-ossp";

-- 1. Helper Function to prevent RLS recursion
-- This runs as 'security definer' to bypass RLS when checking roles
create or replace function public.get_my_role()
returns text language plpgsql security definer set search_path = public as $$
begin
  return (select role from public.profiles where id = auth.uid());
end;
$$;

-- 2. Profiles Table (Core User Data)
create table if not exists public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'student' CHECK (role IN ('student', 'admin', 'super_admin')),
    -- Gamification
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    coins INTEGER DEFAULT 100,
    streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    hearts INTEGER DEFAULT 5,
    max_hearts INTEGER DEFAULT 5,
    -- Onboarding/Preferences
    target_companies TEXT[] DEFAULT '{}',
    prep_types TEXT[] DEFAULT '{}',
    daily_goal INTEGER DEFAULT 30,
    onboarding_complete BOOLEAN DEFAULT false,
    -- Metadata
    last_active TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Trigger: Auto-create profile ONLY when email is confirmed / verified
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is null or lower(new.email) not like '%@kiet.edu' then
    raise exception 'Access restricted: Only @kiet.edu emails are allowed.';
  end if;

  -- Only create profile if email is confirmed OR provider is social OAuth (google/github)
  if new.email_confirmed_at is not null or coalesce(new.raw_app_meta_data->>'provider', '') != 'email' then
    insert into public.profiles (id, email, full_name, avatar_url)
    values (
      new.id, 
      new.email, 
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'avatar_url'
    )
    on conflict (id) do update set
      email = excluded.email,
      full_name = coalesce(excluded.full_name, profiles.full_name);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email_confirmed_at on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Classes System
create table if not exists public.classes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    invite_code TEXT UNIQUE NOT NULL,
    admin_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

create table if not exists public.class_members (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(class_id, student_id)
);

-- 5. Questions Pool
create table if not exists public.questions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    text TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of strings
    correct_answer INTEGER NOT NULL, -- Index of correct option (0, 1, 2, etc.)
    explanation TEXT,
    category TEXT NOT NULL, -- 'aptitude', 'coding', 'technical', etc.
    difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    company TEXT DEFAULT 'general',
    xp_reward INTEGER DEFAULT 15,
    coin_reward INTEGER DEFAULT 5,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    tags TEXT[] DEFAULT '{}',
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Quizzes (Tests)
create table if not exists public.quizzes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'mixed',
    difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    company TEXT DEFAULT 'general',
    duration INTEGER DEFAULT 15, -- minutes
    passing_score INTEGER DEFAULT 60, -- percentage
    xp_reward INTEGER DEFAULT 100,
    coin_reward INTEGER DEFAULT 40,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
    is_live BOOLEAN DEFAULT false,
    join_code TEXT UNIQUE,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    deadline TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Quiz Questions (Junction Table for Reusability)
create table if not exists public.quiz_questions (
    quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
    question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
    sort_order INTEGER DEFAULT 0,
    PRIMARY KEY (quiz_id, question_id)
);

-- 8. Quiz Attempts (Tracking Progress)
create table if not exists public.quiz_attempts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
    score INTEGER DEFAULT 0, -- percentage
    answers JSONB DEFAULT '[]'::jsonb, -- [{question_id, selected_index, is_correct}]
    time_taken INTEGER DEFAULT 0, -- seconds
    xp_earned INTEGER DEFAULT 0,
    coins_earned INTEGER DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. File Uploads & Extraction (AI Content Generation)
create table if not exists public.uploaded_files (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    file_name TEXT NOT NULL,
    file_url TEXT,
    storage_path TEXT NOT NULL,
    user_id UUID REFERENCES public.profiles(id),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

create table if not exists public.extracted_questions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    file_id UUID REFERENCES public.uploaded_files(id) ON DELETE CASCADE,
    question_data JSONB NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Notifications
create table if not exists public.notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    type TEXT DEFAULT 'info' CHECK (type IN ('info', 'achievement', 'test', 'streak', 'system')),
    action_url TEXT,
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- CLEANUP: Drop old policies to avoid duplicates
DO $$ 
BEGIN
    -- This is a generic way to drop all policies if needed, 
    -- but we'll stick to targeted drops for the tables we just updated.
END $$;

-- ─── PROFILES POLICIES ──────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── QUESTIONS POLICIES ─────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Anyone can read active questions" ON public.questions;
CREATE POLICY "Anyone can read active questions" ON public.questions FOR SELECT USING (status = 'active');

DROP POLICY IF EXISTS "Admins can manage questions" ON public.questions;
CREATE POLICY "Admins can manage questions" ON public.questions FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── QUIZZES POLICIES ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Anyone can read active quizzes" ON public.quizzes;
CREATE POLICY "Anyone can read active quizzes" ON public.quizzes FOR SELECT USING (status = 'active');

DROP POLICY IF EXISTS "Admins can manage quizzes" ON public.quizzes;
CREATE POLICY "Admins can manage quizzes" ON public.quizzes FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── QUIZ QUESTIONS POLICIES ─────────────────────────────────────────────────
DROP POLICY IF EXISTS "Anyone can read quiz_questions" ON public.quiz_questions;
CREATE POLICY "Anyone can read quiz_questions" ON public.quiz_questions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage quiz_questions" ON public.quiz_questions;
CREATE POLICY "Admins can manage quiz_questions" ON public.quiz_questions FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── QUIZ ATTEMPTS POLICIES ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "Students can read own attempts" ON public.quiz_attempts;
CREATE POLICY "Students can read own attempts" ON public.quiz_attempts FOR SELECT USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Students can insert own attempts" ON public.quiz_attempts;
CREATE POLICY "Students can insert own attempts" ON public.quiz_attempts FOR INSERT WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "Admins can read all attempts" ON public.quiz_attempts;
CREATE POLICY "Admins can read all attempts" ON public.quiz_attempts FOR SELECT USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── NOTIFICATIONS POLICIES ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can insert notifications" ON public.notifications;
CREATE POLICY "Admins can insert notifications" ON public.notifications FOR INSERT WITH CHECK (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── CLASSES POLICIES ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can manage classes" ON public.classes;
CREATE POLICY "Admins can manage classes" ON public.classes FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

DROP POLICY IF EXISTS "Students can read their class" ON public.classes;
CREATE POLICY "Students can read their class" ON public.classes FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.class_members WHERE class_id = id AND student_id = auth.uid())
);

-- ─── CLASS MEMBERS POLICIES ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "Students can read own membership" ON public.class_members;
CREATE POLICY "Students can read own membership" ON public.class_members FOR SELECT USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Admins can manage class_members" ON public.class_members;
CREATE POLICY "Admins can manage class_members" ON public.class_members FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ─── FILE/EXTRACTION POLICIES ────────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can manage uploaded_files" ON public.uploaded_files;
CREATE POLICY "Admins can manage uploaded_files" ON public.uploaded_files FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

DROP POLICY IF EXISTS "Admins can manage extracted_questions" ON public.extracted_questions;
CREATE POLICY "Admins can manage extracted_questions" ON public.extracted_questions FOR ALL USING (
  public.get_my_role() IN ('admin', 'super_admin')
);

-- ============================================================
-- FINAL TOUCHES
-- ============================================================

-- Ensure your account is a Super Admin
-- Run this AFTER you have signed up in the application
UPDATE public.profiles 
SET role = 'super_admin'
WHERE email = 's.shreyansh.1206@gmail.com';
