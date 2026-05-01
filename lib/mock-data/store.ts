export interface StoreItem {
  id: string;
  title: string;
  description: string;
  category: 'mock_test' | 'course' | 'question_pack' | 'cosmetic';
  price: number;
  icon: string;
  color: string;
  popular: boolean;
  purchased: boolean;
}

export const storeItems: StoreItem[] = [
  { id: 's1', title: 'Advanced Mock Test Pack', description: 'Unlock 5 advanced-level mock tests with timer and detailed analytics.', category: 'mock_test', price: 500, icon: '📋', color: '#8b5cf6', popular: true, purchased: false },
  { id: 's2', title: 'TCS NQT Premium Course', description: 'Comprehensive video course covering all TCS NQT topics with practice sets.', category: 'course', price: 800, icon: '🎓', color: '#06b6d4', popular: true, purchased: false },
  { id: 's3', title: 'Amazon Interview Prep Kit', description: '100+ curated questions from previous Amazon interviews with solutions.', category: 'question_pack', price: 600, icon: '📦', color: '#f59e0b', popular: false, purchased: false },
  { id: 's4', title: 'DSA Mastery Questions', description: '50 hand-picked data structure and algorithm problems with explanations.', category: 'question_pack', price: 400, icon: '💻', color: '#10b981', popular: false, purchased: true },
  { id: 's5', title: 'Verbal Ability Booster', description: 'Advanced verbal ability practice with RC passages and grammar exercises.', category: 'course', price: 350, icon: '📖', color: '#f43f5e', popular: false, purchased: false },
  { id: 's6', title: 'Premium Avatar Pack', description: 'Unlock exclusive animated avatars to show off on the leaderboard.', category: 'cosmetic', price: 200, icon: '🎨', color: '#a78bfa', popular: false, purchased: false },
  { id: 's7', title: 'Company-Specific Bundle', description: 'Get all papers and quizzes for any 3 companies of your choice.', category: 'mock_test', price: 1200, icon: '🏢', color: '#3b82f6', popular: true, purchased: false },
  { id: 's8', title: 'XP Boost (7 Days)', description: 'Earn 2x XP from all activities for the next 7 days.', category: 'cosmetic', price: 300, icon: '⚡', color: '#f59e0b', popular: false, purchased: false },
  { id: 's9', title: 'Reasoning Master Pack', description: '75 challenging logical reasoning questions with step-by-step solutions.', category: 'question_pack', price: 450, icon: '🧩', color: '#8b5cf6', popular: false, purchased: false },
  { id: 's10', title: 'Full Access Pass', description: 'Unlock everything in the store. The ultimate preparation package.', category: 'course', price: 2500, icon: '👑', color: '#f59e0b', popular: true, purchased: false },
];
