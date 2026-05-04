'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useUser } from './UserContext';
import { createClient } from '@/lib/supabase/client';
import { journeyStages as initialJourney, JourneyStage } from '@/lib/mock-data/game'; // Keeping journey local for now unless user wants dynamic stages

export type SkillNode = {
  id: string;
  name: string;
  description: string;
  category: string;
  level: number;
  maxLevel: number;
  xpCost: number;
  prerequisite: string | null;
  unlocked: boolean;
  active: boolean;
  icon: string;
  color: string;
  position: { x: number; y: number };
};

interface GameContextType {
  skillTree: SkillNode[];
  journey: JourneyStage[];
  levelUpSkill: (nodeId: string) => Promise<boolean>;
  completeSubstage: (stageId: string, substageIndex: number) => Promise<void>;
  defeatBoss: (bossId: string, score: number) => Promise<void>;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { profile, addXP, refreshProfile } = useUser();
  const supabase = createClient();
  
  const [skillTree, setSkillTree] = useState<SkillNode[]>([]);
  const [journey, setJourney] = useState<JourneyStage[]>(initialJourney);

  useEffect(() => {
    async function fetchSkills() {
      if (!profile?.id) return;
      
      const { data: nodes } = await supabase.from('skill_nodes').select('*');
      const { data: userSkills } = await supabase.from('user_skills').select('skill_id').eq('user_id', profile.id);

      if (nodes) {
        const owned = new Set(userSkills?.map(s => s.skill_id) || []);
        
        // Map DB nodes to our frontend shape
        const mapped = nodes.map((n: any) => ({
          id: n.id,
          name: n.title,
          description: n.description,
          category: n.category,
          level: owned.has(n.id) ? 1 : 0,
          maxLevel: 1, // Simplified for DB version
          xpCost: n.xp_cost,
          prerequisite: n.parent_node_id,
          unlocked: n.parent_node_id ? owned.has(n.parent_node_id) : true,
          active: owned.has(n.id),
          icon: n.icon || '⭐',
          color: '#8b5cf6',
          // Assign random positions just for rendering if not stored
          position: { 
            x: 20 + Math.random() * 60, 
            y: 20 + Math.random() * 60 
          }
        })) as SkillNode[];

        setSkillTree(mapped);
      }
    }
    fetchSkills();
  }, [profile?.id, supabase]);

  const levelUpSkill = useCallback(async (nodeId: string): Promise<boolean> => {
    if (!profile?.id) return false;
    const node = skillTree.find(n => n.id === nodeId);
    if (!node || !node.unlocked || node.active) return false;
    
    if ((profile?.xp ?? 0) < node.xpCost) return false;

    // Deduct cost and save in DB
    await supabase.from('user_skills').insert({
      user_id: profile.id,
      skill_id: node.id
    });

    const newTree = skillTree.map(n => {
      if (n.id === nodeId) return { ...n, level: 1, active: true };
      if (n.prerequisite === nodeId) return { ...n, unlocked: true };
      return n;
    });

    setSkillTree(newTree);
    await refreshProfile();
    return true;
  }, [skillTree, profile, refreshProfile, supabase]);

  const completeSubstage = useCallback(async (stageId: string, substageIndex: number) => {
    // Keep journey in memory for now
    const newJourney = journey.map(stage => {
      if (stage.id === stageId) {
        const newSubstages = [...stage.substages];
        newSubstages[substageIndex].completed = true;
        const allDone = newSubstages.every(s => s.completed);
        return { ...stage, substages: newSubstages, status: allDone ? 'completed' : 'current' as any };
      }
      return stage;
    });

    const currentIdx = newJourney.findIndex(s => s.id === stageId);
    if (newJourney[currentIdx].status === 'completed' && currentIdx < newJourney.length - 1) {
      newJourney[currentIdx + 1].status = 'current';
    }

    setJourney(newJourney);
    addXP(50);
  }, [journey, addXP]);

  const defeatBoss = useCallback(async (bossId: string, score: number) => {
    addXP(500);
  }, [addXP]);

  return (
    <GameContext.Provider value={{ skillTree, journey, levelUpSkill, completeSubstage, defeatBoss }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
