export const APP_NAME = 'PrepQuest';
export const APP_TAGLINE = 'Master Verbal Ability for Placements';
export const APP_DESCRIPTION = 'Premium gamified verbal ability preparation platform to help you land your dream job.';

export const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Practice', href: '/practice', icon: 'BookOpen' },
  { label: 'Quiz', href: '/quiz', icon: 'Zap' },
  { label: 'Store', href: '/store', icon: 'ShoppingBag' },
  { label: 'Profile', href: '/profile', icon: 'User' },
] as const;

export const LEVEL_THRESHOLDS = [
  0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5200,
  6500, 8000, 10000, 12500, 15000, 18000, 21500, 25500, 30000, 35000,
];

export const LEVEL_TITLES = [
  'Novice', 'Beginner', 'Learner', 'Explorer', 'Apprentice',
  'Scholar', 'Practitioner', 'Skilled', 'Proficient', 'Expert',
  'Specialist', 'Master', 'Grandmaster', 'Legend', 'Champion',
  'Elite', 'Supreme', 'Mythic', 'Immortal', 'Transcendent',
];

export const DIFFICULTY_COLORS: Record<string, { bg: string, text: string, border: string }> = {
  easy:   { bg: 'bg-emerald-50',  text: 'text-emerald-700', border: 'border-emerald-200' },
  medium: { bg: 'bg-amber-50',    text: 'text-amber-700',   border: 'border-amber-200' },
  hard:   { bg: 'bg-rose-50',     text: 'text-rose-700',    border: 'border-rose-200' },
};

export const PREP_TYPES = [
  { id: 'reading comprehension', label: 'Reading Comprehension', icon: '📖', color: '#6D5DFC' },
  { id: 'sentence correction',   label: 'Sentence Correction',   icon: '📝', color: '#3B82F6' },
  { id: 'vocabulary',            label: 'Vocabulary',            icon: '✨', color: '#22C55E' },
  { id: 'grammar',               label: 'Grammar',               icon: '🧠', color: '#F59E0B' },
] as const;
