export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  coins: number;
  streak: number;
  longestStreak: number;
  totalQuizzes: number;
  totalCorrect: number;
  joinDate: string;
  selectedCompanies: string[];
  selectedPrepTypes: string[];
  dailyGoalMinutes: number;
  targetDate: string;
  onboardingComplete: boolean;
  hearts: number;
  maxHearts: number;
  dailySpinAvailable: boolean;
  league: string;
  comboMultiplier: number;
}

export const mockUser: UserProfile = {
  id: 'u1',
  name: 'Shreyansh',
  email: 'shreyansh@prepquest.io',
  avatar: '🚀',
  level: 7,
  xp: 2850,
  coins: 1420,
  streak: 12,
  longestStreak: 28,
  totalQuizzes: 47,
  totalCorrect: 389,
  joinDate: '2025-12-15',
  selectedCompanies: ['amazon', 'tcs', 'infosys', 'google', 'wipro'],
  selectedPrepTypes: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'],
  dailyGoalMinutes: 30,
  targetDate: '2026-06-30',
  onboardingComplete: true,
  hearts: 3,
  maxHearts: 5,
  dailySpinAvailable: true,
  league: 'Gold',
  comboMultiplier: 1,
};
