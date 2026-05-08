export const APP_NAME = 'PrepQuest';
export const APP_TAGLINE = 'Level Up Your Recruitment Game';
export const APP_DESCRIPTION = 'Gamified interview preparation platform to help you land your dream job.';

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
  easy: { bg: 'bg-[#d1ff4d]', text: 'text-black', border: 'border-black' },
  medium: { bg: 'bg-[#ffda4d]', text: 'text-black', border: 'border-black' },
  hard: { bg: 'bg-[#ff6b6b]', text: 'text-white', border: 'border-black' },
};

export const PREP_TYPES = [
  { id: 'amcat', label: 'AMCAT', icon: '📝', color: '#8b5cf6' },
  { id: 'aptitude', label: 'Aptitude', icon: '🧮', color: '#06b6d4' },
  { id: 'coding', label: 'Coding', icon: '💻', color: '#10b981' },
  { id: 'reasoning', label: 'Reasoning', icon: '🧩', color: '#f59e0b' },
  { id: 'verbal', label: 'Verbal', icon: '📖', color: '#f43f5e' },
  { id: 'technical', label: 'Technical', icon: '⚙️', color: '#3b82f6' },
] as const;
