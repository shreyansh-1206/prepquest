'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { skillTree as initialSkillTree, journeyStages as initialJourney, SkillNode, JourneyStage } from '@/lib/mock-data/game';
import { useUser } from './UserContext';
import { createClient } from '@/lib/supabase/client';

interface GameContextType {
  skillTree: SkillNode[];
  journey: JourneyStage[];
  levelUpSkill: (nodeId: string) => Promise<boolean>;
  completeSubstage: (stageId: string, substageIndex: number) => Promise<void>;
  defeatBoss: (bossId: string, score: number) => Promise<void>;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { profile, addXP, spendCoins, refreshProfile } = useUser();
  const supabase = createClient();
  
  const [skillTree, setSkillTree] = useState<SkillNode[]>(initialSkillTree);
  const [journey, setJourney] = useState<JourneyStage[]>(initialJourney);

  // Sync with DB if needed (for now keep in state/localStorage for speed, but provide hooks for DB)
  useEffect(() => {
    const savedSkills = localStorage.getItem('pq_skill_tree');
    const savedJourney = localStorage.getItem('pq_journey');
    if (savedSkills) setSkillTree(JSON.parse(savedSkills));
    if (savedJourney) setJourney(JSON.parse(savedJourney));
  }, []);

  const saveState = (skills: SkillNode[], j: JourneyStage[]) => {
    localStorage.setItem('pq_skill_tree', JSON.stringify(skills));
    localStorage.setItem('pq_journey', JSON.stringify(j));
  };

  const levelUpSkill = useCallback(async (nodeId: string): Promise<boolean> => {
    const node = skillTree.find(n => n.id === nodeId);
    if (!node || !node.unlocked || node.level >= node.maxLevel) return false;
    
    const cost = node.xpCost;
    if ((profile?.xp ?? 0) < cost) return false;

    // Deduct cost (using a simplified version for mock, in real DB this would be a transaction)
    // For now, we assume XP is a lifetime stat, so we just check if they have enough
    
    const newTree = skillTree.map(n => {
      if (n.id === nodeId) {
        const newLevel = n.level + 1;
        return { ...n, level: newLevel, active: true };
      }
      // Unlock children
      if (n.prerequisite === nodeId) {
        return { ...n, unlocked: true };
      }
      return n;
    });

    setSkillTree(newTree);
    saveState(newTree, journey);
    await refreshProfile();
    return true;
  }, [skillTree, journey, profile, refreshProfile]);

  const completeSubstage = useCallback(async (stageId: string, substageIndex: number) => {
    const newJourney = journey.map(stage => {
      if (stage.id === stageId) {
        const newSubstages = [...stage.substages];
        newSubstages[substageIndex].completed = true;
        
        // If all completed, mark stage as done and unlock next
        const allDone = newSubstages.every(s => s.completed);
        return { ...stage, substages: newSubstages, status: allDone ? 'completed' : 'current' as any };
      }
      return stage;
    });

    // Check if we need to unlock next stage
    const currentIdx = newJourney.findIndex(s => s.id === stageId);
    if (newJourney[currentIdx].status === 'completed' && currentIdx < newJourney.length - 1) {
      newJourney[currentIdx + 1].status = 'current';
    }

    setJourney(newJourney);
    saveState(skillTree, newJourney);
    addXP(50); // Reward for substage
  }, [journey, skillTree, addXP]);

  const defeatBoss = useCallback(async (bossId: string, score: number) => {
    // Add logic for boss defeat
    addXP(500);
    // ...
  }, [addXP]);

  return (
    <GameContext.Provider value={{
      skillTree,
      journey,
      levelUpSkill,
      completeSubstage,
      defeatBoss
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
