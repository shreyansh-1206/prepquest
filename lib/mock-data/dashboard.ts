export const weeklyProgressData = [
  { day: 'Mon', questions: 18, target: 15 },
  { day: 'Tue', questions: 24, target: 15 },
  { day: 'Wed', questions: 12, target: 15 },
  { day: 'Thu', questions: 30, target: 15 },
  { day: 'Fri', questions: 22, target: 15 },
  { day: 'Sat', questions: 8, target: 15 },
  { day: 'Sun', questions: 16, target: 15 },
];

export const skillRadarData = [
  { skill: 'Quantitative', score: 78, fullMark: 100 },
  { skill: 'Verbal', score: 65, fullMark: 100 },
  { skill: 'Logical', score: 82, fullMark: 100 },
  { skill: 'Coding', score: 71, fullMark: 100 },
  { skill: 'Technical', score: 60, fullMark: 100 },
];

export const interviewReadiness = {
  score: 73,
  label: 'Good',
  breakdown: [
    { category: 'Aptitude', score: 78, color: '#8b5cf6' },
    { category: 'Coding', score: 71, color: '#06b6d4' },
    { category: 'Reasoning', score: 82, color: '#10b981' },
    { category: 'Verbal', score: 65, color: '#f59e0b' },
    { category: 'Technical', score: 60, color: '#f43f5e' },
  ],
};

export const companyProgress = [
  { id: 'amazon', name: 'Amazon', logo: '🔶', progress: 68, papersCompleted: 3, totalPapers: 4, color: '#f59e0b' },
  { id: 'tcs', name: 'TCS', logo: '🔷', progress: 82, papersCompleted: 3, totalPapers: 4, color: '#3b82f6' },
  { id: 'infosys', name: 'Infosys', logo: '🟢', progress: 45, papersCompleted: 2, totalPapers: 4, color: '#10b981' },
  { id: 'google', name: 'Google', logo: '🟣', progress: 35, papersCompleted: 1, totalPapers: 4, color: '#8b5cf6' },
  { id: 'wipro', name: 'Wipro', logo: '🔴', progress: 55, papersCompleted: 2, totalPapers: 4, color: '#f43f5e' },
];

export const generateHeatmapData = () => {
  const data: { date: string; count: number }[] = [];
  const today = new Date();
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dayOfWeek = date.getDay();
    let probability = 0.6;
    if (dayOfWeek === 0 || dayOfWeek === 6) probability = 0.4;
    const isActive = Math.random() < probability;
    const count = isActive ? Math.floor(Math.random() * 4) + 1 : 0;
    data.push({
      date: date.toISOString().split('T')[0],
      count,
    });
  }
  return data;
};

export const leaderboardData = [
  { rank: 1, name: 'Priya Sharma', avatar: '👩‍💻', xp: 12500, level: 14, streak: 45 },
  { rank: 2, name: 'Arjun Patel', avatar: '👨‍🎓', xp: 11200, level: 13, streak: 38 },
  { rank: 3, name: 'Sneha Reddy', avatar: '🧑‍🔬', xp: 10800, level: 12, streak: 32 },
  { rank: 4, name: 'Rahul Kumar', avatar: '🧑‍💻', xp: 9500, level: 11, streak: 28 },
  { rank: 5, name: 'Ananya Gupta', avatar: '👩‍🎓', xp: 8900, level: 10, streak: 25 },
  { rank: 6, name: 'Vikram Singh', avatar: '👨‍💼', xp: 7200, level: 9, streak: 20 },
  { rank: 7, name: 'Shreyansh', avatar: '🚀', xp: 2850, level: 7, streak: 12, isCurrentUser: true },
  { rank: 8, name: 'Deepa Nair', avatar: '👩‍🔬', xp: 2600, level: 6, streak: 10 },
  { rank: 9, name: 'Karthik M', avatar: '🧑‍🎓', xp: 2100, level: 5, streak: 8 },
  { rank: 10, name: 'Meera Joshi', avatar: '👩‍💻', xp: 1800, level: 4, streak: 5 },
];

export const weakTopics = [
  { topic: 'Probability', category: 'Quantitative', score: 35, totalQuestions: 20, correctAnswers: 7 },
  { topic: 'Permutations & Combinations', category: 'Quantitative', score: 42, totalQuestions: 15, correctAnswers: 6 },
  { topic: 'Reading Comprehension', category: 'Verbal', score: 48, totalQuestions: 25, correctAnswers: 12 },
  { topic: 'Data Structures', category: 'Coding', score: 52, totalQuestions: 18, correctAnswers: 9 },
  { topic: 'Syllogisms', category: 'Logical', score: 55, totalQuestions: 20, correctAnswers: 11 },
];

export const roadmapMilestones = [
  { id: 1, title: 'Complete Onboarding', description: 'Set up your profile and goals', status: 'completed' as const, xpReward: 50, date: '2025-12-15' },
  { id: 2, title: 'First Quiz Completed', description: 'Take your first practice quiz', status: 'completed' as const, xpReward: 100, date: '2025-12-18' },
  { id: 3, title: 'TCS Paper 2023', description: 'Complete all sections of TCS 2023 paper', status: 'completed' as const, xpReward: 200, date: '2026-01-05' },
  { id: 4, title: '7-Day Streak', description: 'Maintain a 7-day practice streak', status: 'completed' as const, xpReward: 150, date: '2026-01-22' },
  { id: 5, title: 'Reach Level 5', description: 'Earn enough XP to reach Level 5', status: 'completed' as const, xpReward: 250, date: '2026-02-10' },
  { id: 6, title: 'Amazon Paper 2024', description: 'Complete Amazon 2024 aptitude paper', status: 'current' as const, xpReward: 200, date: '' },
  { id: 7, title: 'Master Probability', description: 'Score 80%+ in probability questions', status: 'upcoming' as const, xpReward: 300, date: '' },
  { id: 8, title: '30-Day Streak', description: 'Maintain a 30-day practice streak', status: 'upcoming' as const, xpReward: 500, date: '' },
  { id: 9, title: 'All Companies Covered', description: 'Complete at least 1 paper from each company', status: 'upcoming' as const, xpReward: 400, date: '' },
  { id: 10, title: 'Interview Ready!', description: 'Achieve 85%+ readiness score', status: 'upcoming' as const, xpReward: 1000, date: '' },
];

export const studyTimeData = [
  { date: 'Apr 01', minutes: 25 },
  { date: 'Apr 02', minutes: 40 },
  { date: 'Apr 03', minutes: 35 },
  { date: 'Apr 04', minutes: 50 },
  { date: 'Apr 05', minutes: 20 },
  { date: 'Apr 06', minutes: 15 },
  { date: 'Apr 07', minutes: 45 },
  { date: 'Apr 08', minutes: 30 },
  { date: 'Apr 09', minutes: 55 },
  { date: 'Apr 10', minutes: 40 },
  { date: 'Apr 11', minutes: 35 },
  { date: 'Apr 12', minutes: 60 },
  { date: 'Apr 13', minutes: 25 },
  { date: 'Apr 14', minutes: 45 },
  { date: 'Apr 15', minutes: 50 },
  { date: 'Apr 16', minutes: 30 },
  { date: 'Apr 17', minutes: 42 },
  { date: 'Apr 18', minutes: 38 },
  { date: 'Apr 19', minutes: 55 },
  { date: 'Apr 20', minutes: 28 },
  { date: 'Apr 21', minutes: 48 },
  { date: 'Apr 22', minutes: 35 },
  { date: 'Apr 23', minutes: 60 },
  { date: 'Apr 24', minutes: 42 },
  { date: 'Apr 25', minutes: 30 },
  { date: 'Apr 26', minutes: 50 },
  { date: 'Apr 27', minutes: 45 },
  { date: 'Apr 28', minutes: 38 },
];

export const achievements = [
  { id: 'a1', title: 'First Steps', description: 'Complete your first quiz', icon: '🎯', earned: true, date: '2025-12-18' },
  { id: 'a2', title: 'Week Warrior', description: 'Practice for 7 consecutive days', icon: '🔥', earned: true, date: '2026-01-22' },
  { id: 'a3', title: 'Speed Demon', description: 'Complete a quiz in under 5 minutes', icon: '⚡', earned: true, date: '2026-02-03' },
  { id: 'a4', title: 'Perfect Score', description: 'Get 100% on any quiz', icon: '💯', earned: true, date: '2026-03-15' },
  { id: 'a5', title: 'Coin Collector', description: 'Earn 1000 coins', icon: '🪙', earned: true, date: '2026-04-02' },
  { id: 'a6', title: 'Scholar', description: 'Reach Level 10', icon: '🎓', earned: false, date: '' },
  { id: 'a7', title: 'Marathon Runner', description: '30-day streak', icon: '🏃', earned: false, date: '' },
  { id: 'a8', title: 'Master Mind', description: 'Score 90%+ in all categories', icon: '🧠', earned: false, date: '' },
];

export const xpHistory = [
  { action: 'Quiz: Amazon Aptitude', xp: 75, time: '2 hours ago' },
  { action: 'Daily Login Bonus', xp: 10, time: '5 hours ago' },
  { action: 'Study Session (30 min)', xp: 25, time: 'Yesterday' },
  { action: 'Quiz: TCS Reasoning', xp: 60, time: 'Yesterday' },
  { action: 'Streak Bonus (10 days)', xp: 100, time: '2 days ago' },
];
