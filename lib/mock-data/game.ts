// ============ GAME ENGINE MOCK DATA ============

// ---- Daily Quests ----
export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
  progress: number;
  target: number;
  completed: boolean;
  type: 'practice' | 'quiz' | 'streak' | 'study' | 'social';
}

export const dailyQuests: DailyQuest[] = [
  { id: 'dq1', title: 'Daily Grind', description: 'Answer 10 questions today', icon: '📝', xpReward: 50, coinReward: 20, progress: 7, target: 10, completed: false, type: 'practice' },
  { id: 'dq2', title: 'Quiz Master', description: 'Complete 2 quizzes', icon: '⚡', xpReward: 75, coinReward: 30, progress: 2, target: 2, completed: true, type: 'quiz' },
  { id: 'dq3', title: 'Streak Keeper', description: 'Login and practice today', icon: '🔥', xpReward: 25, coinReward: 10, progress: 1, target: 1, completed: true, type: 'streak' },
  { id: 'dq4', title: 'Study Hour', description: 'Study for 30 minutes', icon: '📚', xpReward: 60, coinReward: 25, progress: 20, target: 30, completed: false, type: 'study' },
  { id: 'dq5', title: 'Perfectionist', description: 'Get 100% on any quiz', icon: '💯', xpReward: 100, coinReward: 50, progress: 0, target: 1, completed: false, type: 'quiz' },
];

// ---- Weekly Challenges ----
export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
  progress: number;
  target: number;
  completed: boolean;
  expiresIn: string;
}

export const weeklyChallenges: WeeklyChallenge[] = [
  { id: 'wc1', title: 'Marathon Runner', description: 'Answer 100 questions this week', icon: '🏃', xpReward: 300, coinReward: 150, progress: 68, target: 100, completed: false, expiresIn: '3d 12h' },
  { id: 'wc2', title: 'Company Explorer', description: 'Practice papers from 3 different companies', icon: '🏢', xpReward: 200, coinReward: 100, progress: 2, target: 3, completed: false, expiresIn: '3d 12h' },
  { id: 'wc3', title: 'Category Master', description: 'Complete quizzes in all 4 categories', icon: '🎯', xpReward: 250, coinReward: 120, progress: 3, target: 4, completed: false, expiresIn: '3d 12h' },
];

// ---- Lives / Hearts System ----
export interface HeartsState {
  current: number;
  max: number;
  nextRegenAt: string; // ISO date string for next regen
  regenMinutes: number;
}

export const heartsState: HeartsState = {
  current: 3,
  max: 5,
  nextRegenAt: new Date(Date.now() + 18 * 60 * 1000).toISOString(),
  regenMinutes: 30,
};

// ---- Power-ups ----
export interface PowerUp {
  id: string;
  name: string;
  description: string;
  icon: string;
  owned: number;
  price: number;
  color: string;
  type: 'hint' | 'skip' | 'time' | 'shield' | 'double_xp';
}

export const powerUps: PowerUp[] = [
  { id: 'pu1', name: 'Hint Token', description: 'Reveals one wrong answer', icon: '💡', owned: 3, price: 50, color: '#f59e0b', type: 'hint' },
  { id: 'pu2', name: 'Skip Pass', description: 'Skip any question without penalty', icon: '⏭️', owned: 1, price: 75, color: '#8b5cf6', type: 'skip' },
  { id: 'pu3', name: 'Time Freeze', description: '+30 seconds on timed questions', icon: '⏰', owned: 2, price: 60, color: '#06b6d4', type: 'time' },
  { id: 'pu4', name: 'Heart Shield', description: 'Prevents losing a heart on wrong answer', icon: '🛡️', owned: 0, price: 100, color: '#10b981', type: 'shield' },
  { id: 'pu5', name: 'Double XP', description: '2x XP for the next quiz', icon: '✨', owned: 1, price: 150, color: '#f43f5e', type: 'double_xp' },
];

// ---- Skill Tree ----
export interface SkillNode {
  id: string;
  name: string;
  icon: string;
  category: string;
  level: number;
  maxLevel: number;
  xpCost: number;
  unlocked: boolean;
  active: boolean;
  prerequisite: string | null;
  description: string;
  position: { x: number; y: number };
  color: string;
}

export const skillTree: SkillNode[] = [
  // Tier 1 - Foundation
  { id: 'st-basics', name: 'Basics', icon: '📖', category: 'foundation', level: 3, maxLevel: 3, xpCost: 0, unlocked: true, active: true, prerequisite: null, description: 'Core fundamentals', position: { x: 50, y: 90 }, color: '#10b981' },

  // Tier 2 - Core
  { id: 'st-quant', name: 'Quantitative', icon: '🧮', category: 'aptitude', level: 2, maxLevel: 5, xpCost: 200, unlocked: true, active: true, prerequisite: 'st-basics', description: 'Number crunching mastery', position: { x: 20, y: 70 }, color: '#8b5cf6' },
  { id: 'st-verbal', name: 'Verbal', icon: '📝', category: 'verbal', level: 1, maxLevel: 5, xpCost: 200, unlocked: true, active: true, prerequisite: 'st-basics', description: 'Language & comprehension', position: { x: 50, y: 70 }, color: '#f59e0b' },
  { id: 'st-logic', name: 'Logical', icon: '🧩', category: 'reasoning', level: 2, maxLevel: 5, xpCost: 200, unlocked: true, active: true, prerequisite: 'st-basics', description: 'Reasoning & patterns', position: { x: 80, y: 70 }, color: '#06b6d4' },

  // Tier 3 - Advanced
  { id: 'st-prob', name: 'Probability', icon: '🎲', category: 'aptitude', level: 0, maxLevel: 3, xpCost: 400, unlocked: true, active: false, prerequisite: 'st-quant', description: 'Advanced probability', position: { x: 10, y: 50 }, color: '#8b5cf6' },
  { id: 'st-algebra', name: 'Algebra', icon: '📐', category: 'aptitude', level: 1, maxLevel: 3, xpCost: 400, unlocked: true, active: true, prerequisite: 'st-quant', description: 'Advanced algebra', position: { x: 30, y: 50 }, color: '#8b5cf6' },
  { id: 'st-rc', name: 'Reading Comp', icon: '📰', category: 'verbal', level: 0, maxLevel: 3, xpCost: 400, unlocked: false, active: false, prerequisite: 'st-verbal', description: 'Reading comprehension', position: { x: 50, y: 50 }, color: '#f59e0b' },
  { id: 'st-coding', name: 'Coding', icon: '💻', category: 'coding', level: 1, maxLevel: 5, xpCost: 400, unlocked: true, active: true, prerequisite: 'st-logic', description: 'Programming skills', position: { x: 70, y: 50 }, color: '#06b6d4' },
  { id: 'st-di', name: 'Data Interp', icon: '📊', category: 'reasoning', level: 0, maxLevel: 3, xpCost: 400, unlocked: false, active: false, prerequisite: 'st-logic', description: 'Data interpretation', position: { x: 90, y: 50 }, color: '#06b6d4' },

  // Tier 4 - Expert
  { id: 'st-dsa', name: 'DSA', icon: '🌲', category: 'coding', level: 0, maxLevel: 5, xpCost: 600, unlocked: false, active: false, prerequisite: 'st-coding', description: 'Data structures & algo', position: { x: 60, y: 30 }, color: '#f43f5e' },
  { id: 'st-system', name: 'System Design', icon: '⚙️', category: 'coding', level: 0, maxLevel: 3, xpCost: 800, unlocked: false, active: false, prerequisite: 'st-dsa', description: 'System design concepts', position: { x: 80, y: 30 }, color: '#f43f5e' },
  { id: 'st-pnc', name: 'P&C', icon: '🔢', category: 'aptitude', level: 0, maxLevel: 3, xpCost: 600, unlocked: false, active: false, prerequisite: 'st-prob', description: 'Permutation & Combination', position: { x: 20, y: 30 }, color: '#8b5cf6' },

  // Tier 5 - Master
  { id: 'st-master', name: 'Interview Ready', icon: '🏆', category: 'master', level: 0, maxLevel: 1, xpCost: 1000, unlocked: false, active: false, prerequisite: 'st-dsa', description: 'Final boss unlocked!', position: { x: 50, y: 10 }, color: '#f59e0b' },
];

// ---- Placement Journey Map ----
export interface JourneyStage {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'completed' | 'current' | 'locked';
  xpReward: number;
  substages: { name: string; completed: boolean }[];
  bossUnlocked: boolean;
  color: string;
}

export const journeyStages: JourneyStage[] = [
  { id: 'j1', name: 'Foundations', description: 'Master the basics of aptitude & reasoning', icon: '🌱', status: 'completed', xpReward: 200, substages: [{ name: 'Number Systems', completed: true }, { name: 'Basic Algebra', completed: true }, { name: 'Simple Reasoning', completed: true }], bossUnlocked: false, color: '#10b981' },
  { id: 'j2', name: 'Rising Scholar', description: 'Tackle intermediate problems across categories', icon: '📚', status: 'completed', xpReward: 400, substages: [{ name: 'Percentages', completed: true }, { name: 'Time & Work', completed: true }, { name: 'Syllogisms', completed: true }], bossUnlocked: false, color: '#06b6d4' },
  { id: 'j3', name: 'Code Warrior', description: 'Begin your coding journey with DSA fundamentals', icon: '⚔️', status: 'current', xpReward: 600, substages: [{ name: 'Arrays & Strings', completed: true }, { name: 'Linked Lists', completed: false }, { name: 'Trees & Graphs', completed: false }], bossUnlocked: true, color: '#8b5cf6' },
  { id: 'j4', name: 'Company Prep', description: 'Practice company-specific papers and patterns', icon: '🏢', status: 'locked', xpReward: 800, substages: [{ name: 'TCS Pattern', completed: false }, { name: 'Amazon SDE', completed: false }, { name: 'Infosys InfyTQ', completed: false }], bossUnlocked: false, color: '#f59e0b' },
  { id: 'j5', name: 'Interview Boss', description: 'Face the final interview simulation', icon: '👑', status: 'locked', xpReward: 1500, substages: [{ name: 'HR Round', completed: false }, { name: 'Technical Round', completed: false }, { name: 'Final Boss', completed: false }], bossUnlocked: false, color: '#f43f5e' },
];

// ---- Boss Battles ----
export interface BossBattle {
  id: string;
  name: string;
  company: string;
  description: string;
  icon: string;
  difficulty: 'medium' | 'hard' | 'legendary';
  questionCount: number;
  timeLimit: number;
  xpReward: number;
  coinReward: number;
  unlocked: boolean;
  defeated: boolean;
  attempts: number;
  bestScore: number | null;
  hp: number;
  color: string;
}

export const bossBattles: BossBattle[] = [
  { id: 'bb1', name: 'TCS Guardian', company: 'TCS', description: 'Defeat the TCS aptitude guardian with 80%+ accuracy', icon: '🔷', difficulty: 'medium', questionCount: 10, timeLimit: 15, xpReward: 500, coinReward: 200, unlocked: true, defeated: true, attempts: 3, bestScore: 90, hp: 100, color: '#3b82f6' },
  { id: 'bb2', name: 'Amazon Titan', company: 'Amazon', description: 'Survive Amazon\'s coding gauntlet', icon: '🔶', difficulty: 'hard', questionCount: 10, timeLimit: 20, xpReward: 800, coinReward: 350, unlocked: true, defeated: false, attempts: 1, bestScore: 50, hp: 150, color: '#f59e0b' },
  { id: 'bb3', name: 'Google Oracle', company: 'Google', description: 'Challenge the legendary Google interview simulation', icon: '🟣', difficulty: 'legendary', questionCount: 10, timeLimit: 25, xpReward: 1200, coinReward: 500, unlocked: false, defeated: false, attempts: 0, bestScore: null, hp: 200, color: '#8b5cf6' },
  { id: 'bb4', name: 'Infosys Sage', company: 'Infosys', description: 'Outsmart the reasoning sage of Infosys', icon: '🟢', difficulty: 'medium', questionCount: 10, timeLimit: 15, xpReward: 500, coinReward: 200, unlocked: true, defeated: false, attempts: 0, bestScore: null, hp: 100, color: '#10b981' },
];

// ---- Ranked Leagues ----
export interface League {
  id: string;
  name: string;
  icon: string;
  color: string;
  minXP: number;
  rank: number;
  totalPlayers: number;
  promotionZone: number;
  relegationZone: number;
}

export const leagues: League[] = [
  { id: 'l1', name: 'Bronze', icon: '🥉', color: '#cd7f32', minXP: 0, rank: 0, totalPlayers: 0, promotionZone: 10, relegationZone: 0 },
  { id: 'l2', name: 'Silver', icon: '🥈', color: '#c0c0c0', minXP: 1000, rank: 0, totalPlayers: 0, promotionZone: 10, relegationZone: 40 },
  { id: 'l3', name: 'Gold', icon: '🥇', color: '#ffd700', minXP: 3000, rank: 12, totalPlayers: 50, promotionZone: 10, relegationZone: 40 },
  { id: 'l4', name: 'Platinum', icon: '💎', color: '#e5e4e2', minXP: 6000, rank: 0, totalPlayers: 0, promotionZone: 5, relegationZone: 20 },
  { id: 'l5', name: 'Diamond', icon: '👑', color: '#b9f2ff', minXP: 10000, rank: 0, totalPlayers: 0, promotionZone: 3, relegationZone: 15 },
];

export const currentLeague = leagues[2]; // Gold

// ---- Spin Wheel ----
export interface SpinPrize {
  id: string;
  label: string;
  icon: string;
  value: number;
  type: 'xp' | 'coins' | 'hearts' | 'powerup' | 'nothing';
  color: string;
  probability: number;
}

export const spinPrizes: SpinPrize[] = [
  { id: 'sp1', label: '50 XP', icon: '⭐', value: 50, type: 'xp', color: '#8b5cf6', probability: 0.2 },
  { id: 'sp2', label: '25 Coins', icon: '🪙', value: 25, type: 'coins', color: '#f59e0b', probability: 0.2 },
  { id: 'sp3', label: '100 XP', icon: '✨', value: 100, type: 'xp', color: '#6366f1', probability: 0.1 },
  { id: 'sp4', label: '+1 Heart', icon: '❤️', value: 1, type: 'hearts', color: '#f43f5e', probability: 0.15 },
  { id: 'sp5', label: 'Hint Token', icon: '💡', value: 1, type: 'powerup', color: '#f59e0b', probability: 0.1 },
  { id: 'sp6', label: '75 Coins', icon: '💰', value: 75, type: 'coins', color: '#10b981', probability: 0.08 },
  { id: 'sp7', label: '200 XP', icon: '🌟', value: 200, type: 'xp', color: '#06b6d4', probability: 0.05 },
  { id: 'sp8', label: 'Try Again', icon: '🎲', value: 0, type: 'nothing', color: '#64748b', probability: 0.12 },
];

// ---- Friend Challenges ----
export interface FriendChallenge {
  id: string;
  challenger: { name: string; avatar: string; level: number };
  category: string;
  status: 'pending' | 'active' | 'won' | 'lost';
  xpReward: number;
  score?: { you: number; them: number };
}

export const friendChallenges: FriendChallenge[] = [
  { id: 'fc1', challenger: { name: 'Priya Sharma', avatar: '👩‍💻', level: 14 }, category: 'aptitude', status: 'pending', xpReward: 100 },
  { id: 'fc2', challenger: { name: 'Arjun Patel', avatar: '👨‍🎓', level: 13 }, category: 'coding', status: 'active', xpReward: 150 },
  { id: 'fc3', challenger: { name: 'Sneha Reddy', avatar: '🧑‍🔬', level: 12 }, category: 'reasoning', status: 'won', xpReward: 120, score: { you: 80, them: 60 } },
  { id: 'fc4', challenger: { name: 'Rahul Kumar', avatar: '🧑‍💻', level: 11 }, category: 'verbal', status: 'lost', xpReward: 80, score: { you: 50, them: 70 } },
];

// ---- AI Recommendations ----
export interface AIRecommendation {
  id: string;
  type: 'weak_area' | 'revision' | 'challenge' | 'path';
  title: string;
  description: string;
  icon: string;
  action: string;
  href: string;
  priority: 'high' | 'medium' | 'low';
  color: string;
}

export const aiRecommendations: AIRecommendation[] = [
  { id: 'ai1', type: 'weak_area', title: 'Probability Needs Work', description: 'Your probability score is 35%. Practice 10 more questions to improve.', icon: '🎯', action: 'Practice Now', href: '/practice', priority: 'high', color: '#f43f5e' },
  { id: 'ai2', type: 'revision', title: 'Time to Revise TCS', description: 'You haven\'t practiced TCS in 5 days. A quick revision can boost retention by 40%.', icon: '🔄', action: 'Revise', href: '/practice/tcs', priority: 'medium', color: '#f59e0b' },
  { id: 'ai3', type: 'challenge', title: 'Ready for Amazon?', description: 'Your coding score is strong enough to attempt the Amazon Boss Battle!', icon: '⚔️', action: 'Battle', href: '/battles', priority: 'high', color: '#8b5cf6' },
  { id: 'ai4', type: 'path', title: 'Unlock DSA Path', description: 'Complete 2 more Coding levels to unlock the DSA skill tree branch.', icon: '🌲', action: 'Skill Tree', href: '/skill-tree', priority: 'low', color: '#06b6d4' },
];

// ---- Combo / Streak Bonuses ----
export const streakBonuses = [
  { days: 3, xpBonus: 50, coinBonus: 20, label: '3-Day Spark' },
  { days: 7, xpBonus: 150, coinBonus: 75, label: 'Week Warrior' },
  { days: 14, xpBonus: 300, coinBonus: 150, label: 'Fortnight Fire' },
  { days: 30, xpBonus: 750, coinBonus: 400, label: 'Monthly Legend' },
  { days: 60, xpBonus: 1500, coinBonus: 800, label: 'Unstoppable' },
  { days: 100, xpBonus: 3000, coinBonus: 1500, label: 'Century King' },
];
