-- ============================================================
-- PrepQuest Database Schema for Supabase (PostgreSQL)
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ─────────────────────────────────────────────────────────────────
-- Extends the built-in auth.users table
create table public.profiles (
  id           uuid references auth.users(id) on delete cascade primary key,
  email        text unique not null,
  full_name    text,
  avatar_url   text,
  role         text not null default 'student' check (role in ('student', 'admin', 'super_admin')),
  -- Gamification
  xp           integer not null default 0,
  level        integer not null default 1,
  coins        integer not null default 100,
  streak       integer not null default 0,
  longest_streak integer not null default 0,
  hearts       integer not null default 5,
  max_hearts   integer not null default 5,
  -- Onboarding
  target_companies text[] default '{}',
  prep_types   text[] default '{}',
  daily_goal   integer default 30,
  onboarding_complete boolean not null default false,
  -- Metadata
  last_active  timestamptz default now(),
  created_at   timestamptz default now()
);

-- Auto-create profile on new user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── CLASSES ──────────────────────────────────────────────────────────────────
create table public.classes (
  id          uuid default uuid_generate_v4() primary key,
  name        text not null,
  invite_code text unique not null,
  admin_id    uuid references public.profiles(id) on delete cascade,
  created_at  timestamptz default now()
);

create table public.class_members (
  id         uuid default uuid_generate_v4() primary key,
  class_id   uuid references public.classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  joined_at  timestamptz default now(),
  unique(class_id, student_id)
);

-- ─── QUESTIONS ────────────────────────────────────────────────────────────────
create table public.questions (
  id             uuid default uuid_generate_v4() primary key,
  text           text not null,
  options        jsonb not null,          -- string[]
  correct_answer integer not null,
  explanation    text,
  difficulty     text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  category       text not null,           -- 'aptitude', 'coding', 'reasoning', 'verbal', 'technical'
  company        text not null default 'general',
  xp_reward      integer not null default 15,
  coin_reward    integer not null default 5,
  status         text not null default 'active' check (status in ('active', 'draft', 'archived')),
  tags           text[] default '{}',
  created_by     uuid references public.profiles(id),
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- ─── QUIZZES (TESTS) ──────────────────────────────────────────────────────────
create table public.quizzes (
  id            uuid default uuid_generate_v4() primary key,
  title         text not null,
  description   text,
  category      text not null default 'mixed',
  company       text not null default 'general',
  difficulty    text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  duration      integer not null default 15,  -- minutes
  passing_score integer not null default 60,  -- percentage
  xp_reward     integer not null default 100,
  coin_reward   integer not null default 40,
  status        text not null default 'active' check (status in ('active', 'draft', 'archived')),
  class_id      uuid references public.classes(id),  -- null = available to all
  scheduled_at  timestamptz,
  deadline      timestamptz,
  created_by    uuid references public.profiles(id),
  created_at    timestamptz default now()
);

create table public.quiz_questions (
  quiz_id     uuid references public.quizzes(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  sort_order  integer not null default 0,
  primary key (quiz_id, question_id)
);

-- ─── QUIZ ATTEMPTS ────────────────────────────────────────────────────────────
create table public.quiz_attempts (
  id           uuid default uuid_generate_v4() primary key,
  quiz_id      uuid references public.quizzes(id) on delete cascade,
  student_id   uuid references public.profiles(id) on delete cascade,
  score        integer not null,           -- percentage 0-100
  answers      jsonb not null default '[]', -- [{question_id, selected, correct}]
  time_taken   integer not null default 0, -- seconds
  xp_earned    integer not null default 0,
  coins_earned integer not null default 0,
  completed_at timestamptz default now()
);

-- ─── FILE UPLOADS ─────────────────────────────────────────────────────────────
create table public.uploaded_files (
  id           uuid default uuid_generate_v4() primary key,
  filename     text not null,
  storage_path text not null,
  file_type    text not null,
  status       text not null default 'processing' check (status in ('processing', 'done', 'error')),
  admin_id     uuid references public.profiles(id),
  created_at   timestamptz default now()
);

create table public.extracted_questions (
  id            uuid default uuid_generate_v4() primary key,
  file_id       uuid references public.uploaded_files(id) on delete cascade,
  question_data jsonb not null,  -- raw extracted Question object
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by   uuid references public.profiles(id),
  reviewed_at   timestamptz,
  created_at    timestamptz default now()
);

-- ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
create table public.notifications (
  id         uuid default uuid_generate_v4() primary key,
  user_id    uuid references public.profiles(id) on delete cascade,
  title      text not null,
  body       text not null,
  type       text not null default 'info' check (type in ('info', 'achievement', 'test', 'streak', 'system')),
  action_url text,
  read       boolean not null default false,
  created_at timestamptz default now()
);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.questions enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.uploaded_files enable row level security;
alter table public.extracted_questions enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users can read their own profile, admins can read all
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Questions: everyone can read active, admins can do all
create policy "Anyone can read active questions" on public.questions for select using (status = 'active');
create policy "Admins can manage questions" on public.questions for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Quizzes: everyone can see active quizzes, admins can manage
create policy "Anyone can read active quizzes" on public.quizzes for select using (status = 'active');
create policy "Admins can manage quizzes" on public.quizzes for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Quiz questions: readable by all
create policy "Anyone can read quiz_questions" on public.quiz_questions for select using (true);
create policy "Admins can manage quiz_questions" on public.quiz_questions for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Quiz attempts: users can read/insert their own
create policy "Students can read own attempts" on public.quiz_attempts for select using (auth.uid() = student_id);
create policy "Students can insert own attempts" on public.quiz_attempts for insert with check (auth.uid() = student_id);
create policy "Admins can read all attempts" on public.quiz_attempts for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Notifications: users can only see their own
create policy "Users can view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "Admins can insert notifications" on public.notifications for insert with check (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Classes: admins can manage, students can read their own
create policy "Admins can manage classes" on public.classes for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);
create policy "Students can read their class" on public.classes for select using (
  exists (select 1 from public.class_members where class_id = id and student_id = auth.uid())
);

-- Class members
create policy "Students can read own membership" on public.class_members for select using (auth.uid() = student_id);
create policy "Students can join class" on public.class_members for insert with check (auth.uid() = student_id);
create policy "Admins can manage class_members" on public.class_members for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- Uploaded files and extracted questions: admins only
create policy "Admins can manage uploaded_files" on public.uploaded_files for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);
create policy "Admins can manage extracted_questions" on public.extracted_questions for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'))
);

-- ─── SEED: Import existing mock questions ─────────────────────────────────────
-- Run the app first, then use the Admin UI to import questions,
-- OR paste the individual INSERT statements here for the mock questions.
