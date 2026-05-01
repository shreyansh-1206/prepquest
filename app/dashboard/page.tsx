'use client';

import React from 'react';
import WelcomeBanner from '@/components/dashboard/WelcomeBanner';
import StatsBar from '@/components/dashboard/StatsBar';
import SkillRadar from '@/components/dashboard/SkillRadar';
import ReadinessScore from '@/components/dashboard/ReadinessScore';
import WeeklyProgress from '@/components/dashboard/WeeklyProgress';
import CompanyTracker from '@/components/dashboard/CompanyTracker';
import XPLevel from '@/components/dashboard/XPLevel';
import StreakTracker from '@/components/dashboard/StreakTracker';
import Leaderboard from '@/components/dashboard/Leaderboard';
import PracticeHeatmap from '@/components/dashboard/PracticeHeatmap';
import WeakTopics from '@/components/dashboard/WeakTopics';
import Roadmap from '@/components/dashboard/Roadmap';
import StudyTimeChart from '@/components/dashboard/StudyTimeChart';
import QuickActions from '@/components/dashboard/QuickActions';
import Achievements from '@/components/dashboard/Achievements';
import DailyQuests from '@/components/dashboard/DailyQuests';
import HeartsDisplay from '@/components/dashboard/HeartsDisplay';
import AIRecommendations from '@/components/dashboard/AIRecommendations';
import PowerUpsBar from '@/components/dashboard/PowerUpsBar';
import LeagueWidget from '@/components/dashboard/LeagueWidget';

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Welcome + Stats */}
      <WelcomeBanner />
      <StatsBar />

      {/* Quick Actions */}
      <QuickActions />

      {/* Game Layer: Quests + Hearts + Power-Ups */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <DailyQuests />
        <div className="space-y-4">
          <HeartsDisplay />
          <PowerUpsBar />
        </div>
        <AIRecommendations />
      </div>

      {/* Core Analytics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <SkillRadar />
        <ReadinessScore />
        <WeeklyProgress />
      </div>

      {/* Progression + Competitive */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <CompanyTracker />
        <XPLevel />
        <LeagueWidget />
      </div>

      {/* Engagement Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StreakTracker />
        <Leaderboard />
        <div className="space-y-4">
          <StudyTimeChart />
          <Achievements />
        </div>
      </div>

      {/* Weak Topics + Roadmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WeakTopics />
        <Roadmap />
      </div>

      {/* Heatmap - Full Width */}
      <PracticeHeatmap />
    </div>
  );
}
