// ============ ADMIN & SUPER ADMIN MOCK DATA ============

// ---- Platform KPIs ----
export interface PlatformKPI {
  label: string;
  value: string;
  change: number;
  icon: string;
  color: string;
}

export const platformKPIs: PlatformKPI[] = [
  { label: 'Total Users', value: '52,847', change: 12.5, icon: '👥', color: '#8b5cf6' },
  { label: 'Active Today', value: '3,291', change: 8.3, icon: '🟢', color: '#10b981' },
  { label: 'Quizzes Taken', value: '184,329', change: 15.2, icon: '⚡', color: '#06b6d4' },
  { label: 'Questions Solved', value: '2.1M', change: 11.7, icon: '📝', color: '#f59e0b' },
  { label: 'Revenue (MRR)', value: '₹4,82,500', change: 22.1, icon: '💰', color: '#10b981' },
  { label: 'Avg Session', value: '24 min', change: 5.4, icon: '⏱️', color: '#3b82f6' },
  { label: 'Retention Rate', value: '78.3%', change: 3.1, icon: '🔄', color: '#8b5cf6' },
  { label: 'NPS Score', value: '72', change: 4.8, icon: '📊', color: '#f43f5e' },
];

// ---- Revenue Data ----
export const revenueData = [
  { month: 'Oct', revenue: 180000, users: 320 },
  { month: 'Nov', revenue: 225000, users: 410 },
  { month: 'Dec', revenue: 310000, users: 580 },
  { month: 'Jan', revenue: 350000, users: 720 },
  { month: 'Feb', revenue: 395000, users: 890 },
  { month: 'Mar', revenue: 442000, users: 1050 },
  { month: 'Apr', revenue: 482500, users: 1240 },
];

// ---- User Growth ----
export const userGrowthData = [
  { month: 'Oct', total: 12400, new: 2100, active: 8200 },
  { month: 'Nov', total: 18500, new: 6100, active: 12400 },
  { month: 'Dec', total: 25800, new: 7300, active: 17200 },
  { month: 'Jan', total: 32100, new: 6300, active: 21500 },
  { month: 'Feb', total: 38900, new: 6800, active: 26100 },
  { month: 'Mar', total: 45600, new: 6700, active: 30400 },
  { month: 'Apr', total: 52847, new: 7247, active: 35200 },
];

// ---- Engagement Funnel ----
export const engagementFunnel = [
  { stage: 'Visited', count: 52847, pct: 100 },
  { stage: 'Signed Up', count: 38200, pct: 72.3 },
  { stage: 'Onboarding', count: 31500, pct: 59.6 },
  { stage: 'First Quiz', count: 24800, pct: 46.9 },
  { stage: 'Day 7 Active', count: 18200, pct: 34.4 },
  { stage: 'Subscribed', count: 8500, pct: 16.1 },
];

// ---- Category Analytics ----
export const categoryPerformance = [
  { category: 'Reading Comprehension', avgScore: 72, totalAttempts: 48200, passRate: 68, color: '#8b5cf6' },
  { category: 'Sentence Correction', avgScore: 58, totalAttempts: 31400, passRate: 52, color: '#06b6d4' },
  { category: 'Vocabulary', avgScore: 75, totalAttempts: 42100, passRate: 71, color: '#10b981' },
  { category: 'Grammar', avgScore: 81, totalAttempts: 35600, passRate: 78, color: '#f59e0b' },
];

// ---- Company Prep Insights ----
export const companyInsights = [
  { company: 'TCS', students: 18200, avgScore: 74, papers: 24, logo: '🔷', color: '#3b82f6' },
  { company: 'Amazon', students: 12400, avgScore: 62, papers: 18, logo: '🔶', color: '#f59e0b' },
  { company: 'Infosys', students: 15800, avgScore: 71, papers: 20, logo: '🟢', color: '#10b981' },
  { company: 'Google', students: 8900, avgScore: 58, papers: 12, logo: '🟣', color: '#8b5cf6' },
  { company: 'Wipro', students: 11200, avgScore: 69, papers: 16, logo: '🔴', color: '#f43f5e' },
  { company: 'Deloitte', students: 7600, avgScore: 73, papers: 10, logo: '🟤', color: '#78716c' },
];

// ---- Admin Question Bank ----
export interface AdminQuestion {
  id: string;
  text: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  company: string;
  avgScore: number;
  attempts: number;
  status: 'active' | 'draft' | 'archived';
  createdAt: string;
  author: string;
}

export const adminQuestions: AdminQuestion[] = [
  { id: 'aq1', text: 'Choose the correct option: "Neither the teacher nor the students ______ present."', category: 'grammar', difficulty: 'easy', company: 'TCS', avgScore: 78, attempts: 3420, status: 'active', createdAt: '2026-01-15', author: 'Admin' },
  { id: 'aq2', text: 'Identify the sentence correction that improves the sentence structure.', category: 'sentence correction', difficulty: 'medium', company: 'Infosys', avgScore: 62, attempts: 2810, status: 'active', createdAt: '2026-01-20', author: 'Admin' },
  { id: 'aq3', text: 'Read the passage and select the author\'s primary thesis.', category: 'reading comprehension', difficulty: 'hard', company: 'Amazon', avgScore: 45, attempts: 1520, status: 'active', createdAt: '2026-02-05', author: 'Admin' },
  { id: 'aq4', text: 'Choose the correct synonym for "Ephemeral"...', category: 'vocabulary', difficulty: 'easy', company: 'General', avgScore: 85, attempts: 4100, status: 'active', createdAt: '2026-02-10', author: 'Admin' },
  { id: 'aq5', text: 'Select the appropriate conjunction to fill the blank.', category: 'grammar', difficulty: 'medium', company: 'Google', avgScore: 58, attempts: 2200, status: 'draft', createdAt: '2026-03-01', author: 'Admin' },
  { id: 'aq6', text: 'Choose the sentence with correct subject-verb agreement.', category: 'grammar', difficulty: 'medium', company: 'TCS', avgScore: 66, attempts: 3800, status: 'active', createdAt: '2026-03-10', author: 'Admin' },
  { id: 'aq7', text: 'Match the vocabulary words with their antonyms.', category: 'vocabulary', difficulty: 'easy', company: 'Wipro', avgScore: 88, attempts: 5200, status: 'archived', createdAt: '2025-12-20', author: 'Admin' },
  { id: 'aq8', text: 'Analyze the argument in the passage and identify the logical flaw.', category: 'reading comprehension', difficulty: 'hard', company: 'Google', avgScore: 32, attempts: 890, status: 'draft', createdAt: '2026-04-01', author: 'Admin' },
];

// ---- Admin Users ----
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin' | 'super_admin';
  status: 'active' | 'suspended' | 'pending';
  joinDate: string;
  lastActive: string;
  xp: number;
  level: number;
  quizzes: number;
  avatar: string;
}

export const adminUsers: AdminUser[] = [
  { id: 'au1', name: 'Shreyansh', email: 'shreyansh@prepquest.io', role: 'student', status: 'active', joinDate: '2025-12-15', lastActive: '2026-04-28', xp: 2850, level: 7, quizzes: 47, avatar: '🚀' },
  { id: 'au2', name: 'Priya Sharma', email: 'priya@email.com', role: 'student', status: 'active', joinDate: '2025-11-20', lastActive: '2026-04-27', xp: 12500, level: 14, quizzes: 124, avatar: '👩‍💻' },
  { id: 'au3', name: 'Arjun Patel', email: 'arjun@email.com', role: 'student', status: 'active', joinDate: '2025-12-01', lastActive: '2026-04-28', xp: 11200, level: 13, quizzes: 98, avatar: '👨‍🎓' },
  { id: 'au4', name: 'Admin One', email: 'admin1@prepquest.io', role: 'admin', status: 'active', joinDate: '2025-10-01', lastActive: '2026-04-28', xp: 0, level: 0, quizzes: 0, avatar: '🛡️' },
  { id: 'au5', name: 'Admin Two', email: 'admin2@prepquest.io', role: 'admin', status: 'active', joinDate: '2025-11-15', lastActive: '2026-04-26', xp: 0, level: 0, quizzes: 0, avatar: '🛡️' },
  { id: 'au6', name: 'Super Admin', email: 'super@prepquest.io', role: 'super_admin', status: 'active', joinDate: '2025-09-01', lastActive: '2026-04-28', xp: 0, level: 0, quizzes: 0, avatar: '👑' },
  { id: 'au7', name: 'Rahul Kumar', email: 'rahul@email.com', role: 'student', status: 'suspended', joinDate: '2026-01-10', lastActive: '2026-03-15', xp: 800, level: 3, quizzes: 12, avatar: '🧑‍💻' },
  { id: 'au8', name: 'Sneha Reddy', email: 'sneha@email.com', role: 'student', status: 'active', joinDate: '2026-01-05', lastActive: '2026-04-28', xp: 10800, level: 12, quizzes: 86, avatar: '🧑‍🔬' },
];

// ---- Subscription Plans ----
export interface SubPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  subscribers: number;
  revenue: number;
  features: string[];
  color: string;
}

export const subscriptionPlans: SubPlan[] = [
  { id: 'free', name: 'Free', price: 0, interval: 'monthly', subscribers: 38200, revenue: 0, features: ['5 quizzes/day', 'Basic analytics', 'Community access'], color: '#64748b' },
  { id: 'pro', name: 'Pro', price: 299, interval: 'monthly', subscribers: 5800, revenue: 1734200, features: ['Unlimited quizzes', 'All companies', 'Special quizzes', 'Priority support'], color: '#8b5cf6' },
  { id: 'elite', name: 'Elite', price: 499, interval: 'monthly', subscribers: 2100, revenue: 1047900, features: ['Everything in Pro', 'AI Coach', 'Resume review', 'Mock interviews', '1-on-1 mentoring'], color: '#f59e0b' },
  { id: 'yearly', name: 'Pro (Annual)', price: 2499, interval: 'yearly', subscribers: 1200, revenue: 2998800, features: ['All Pro features', '2 months free', 'Yearly badge'], color: '#06b6d4' },
];

// ---- Notifications ----
export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  read: boolean;
  time: string;
  icon: string;
}

export const notifications: AppNotification[] = [
  { id: 'n1', title: 'New Achievement!', message: 'You unlocked "Quiz Master" badge', type: 'success', read: false, time: '2 min ago', icon: '🏆' },
  { id: 'n2', title: 'Streak Milestone', message: 'You hit a 12-day streak! +50 bonus XP', type: 'success', read: false, time: '1 hour ago', icon: '🔥' },
  { id: 'n3', title: 'New TCS Papers', message: '3 new TCS 2026 verbal papers just added', type: 'info', read: false, time: '3 hours ago', icon: '📄' },
  { id: 'n4', title: 'Friend Challenge', message: 'Priya challenged you to a verbal duel!', type: 'info', read: true, time: '5 hours ago', icon: '⚔️' },
  { id: 'n5', title: 'Weak Area Alert', message: 'Your Grammar score dropped below 40%', type: 'warning', read: true, time: '1 day ago', icon: '⚠️' },
  { id: 'n6', title: 'Weekly Report', message: 'Your weekly prep summary is ready', type: 'info', read: true, time: '2 days ago', icon: '📊' },
];

// ---- System Activity Log ----
export const activityLog = [
  { time: '10:42 AM', user: 'Admin One', action: 'Added 5 new questions to TCS verbal bank', type: 'content' },
  { time: '10:15 AM', user: 'System', action: 'Daily quiz rotation completed', type: 'system' },
  { time: '09:30 AM', user: 'Super Admin', action: 'Updated subscription pricing', type: 'config' },
  { time: '09:00 AM', user: 'System', action: 'Server health check passed', type: 'system' },
  { time: '08:45 AM', user: 'Admin Two', action: 'Moderated 3 community posts', type: 'moderation' },
  { time: '08:30 AM', user: 'System', action: 'Backup completed successfully', type: 'system' },
  { time: '08:00 AM', user: 'Admin One', action: 'Created new verbal quiz: "Infosys NQT 2026"', type: 'content' },
];

// ---- Role Permissions ----
export const rolePermissions = {
  student: ['view_dashboard', 'take_quiz', 'view_practice', 'use_store', 'view_profile', 'use_community'],
  admin: ['manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_rewards', 'upload_pdfs', 'view_students'],
  super_admin: ['all_admin', 'manage_admins', 'manage_roles', 'view_revenue', 'manage_subscriptions', 'system_settings', 'manage_platform'],
};
