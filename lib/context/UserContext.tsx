'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import type { Profile, Role } from '@/lib/supabase/types';
import { LEVEL_THRESHOLDS } from '@/lib/constants';

interface UserContextType {
  // Auth
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: Role;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  // Profile actions (optimistic updates)
  addXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  incrementStreak: () => void;
  loseHeart: () => boolean;
  gainHeart: () => void;
  refreshProfile: () => Promise<void>;
  // Onboarding
  onboardingComplete: boolean;
  completeOnboarding: (data: {
    targetCompanies: string[];
    prepTypes: string[];
    dailyGoal: number;
  }) => Promise<void>;
}

const UserContext = createContext<UserContextType | null>(null);

const DEFAULT_PROFILE: Profile = {
  id: '',
  email: '',
  full_name: null,
  avatar_url: null,
  role: 'student',
  xp: 0,
  level: 1,
  coins: 100,
  streak: 0,
  longest_streak: 0,
  hearts: 5,
  max_hearts: 5,
  target_companies: [],
  prep_types: [],
  daily_goal: 30,
  onboarding_complete: false,
  last_active: new Date().toISOString(),
  created_at: new Date().toISOString(),
};

export function UserProvider({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) {
      if (error.message.includes('recursion')) {
        console.error('⚠️ Supabase Policy Error: Please run the recursion fix in SQL Editor.');
      }
      return;
    }
    
    if (data) setProfile(data as Profile);
  }, [supabase]);

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  // Listen to auth state changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) fetchProfile(s.user.id);
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) fetchProfile(s.user.id);
      else { setProfile(null); setIsLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, [supabase, fetchProfile]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  // Optimistic update helpers (update local state immediately, sync to DB in background)
  const updateProfileField = useCallback((updates: Partial<Profile>) => {
    setProfile(prev => prev ? { ...prev, ...updates } : prev);
    if (user) {
      supabase.from('profiles').update(updates).eq('id', user.id).then();
    }
  }, [user, supabase]);

  const addXP = useCallback((amount: number) => {
    setProfile(prev => {
      if (!prev) return prev;
      const newXP = prev.xp + amount;
      let newLevel = prev.level;
      for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (newXP >= LEVEL_THRESHOLDS[i]) { newLevel = i + 1; break; }
      }
      const updated = { ...prev, xp: newXP, level: newLevel };
      if (user) supabase.from('profiles').update({ xp: newXP, level: newLevel }).eq('id', user.id).then();
      return updated;
    });
  }, [user, supabase]);

  const addCoins = useCallback((amount: number) => {
    updateProfileField({ coins: (profile?.coins ?? 0) + amount });
  }, [profile, updateProfileField]);

  const spendCoins = useCallback((amount: number): boolean => {
    if (!profile || profile.coins < amount) return false;
    updateProfileField({ coins: profile.coins - amount });
    return true;
  }, [profile, updateProfileField]);

  const incrementStreak = useCallback(() => {
    if (!profile) return;
    const newStreak = profile.streak + 1;
    const newLongest = Math.max(profile.longest_streak, newStreak);
    updateProfileField({ streak: newStreak, longest_streak: newLongest });
  }, [profile, updateProfileField]);

  const loseHeart = useCallback((): boolean => {
    if (!profile || profile.hearts <= 0) return false;
    updateProfileField({ hearts: profile.hearts - 1 });
    return true;
  }, [profile, updateProfileField]);

  const gainHeart = useCallback(() => {
    if (!profile) return;
    updateProfileField({ hearts: Math.min(profile.hearts + 1, profile.max_hearts) });
  }, [profile, updateProfileField]);

  const completeOnboarding = useCallback(async (data: {
    targetCompanies: string[];
    prepTypes: string[];
    dailyGoal: number;
  }) => {
    if (!user) return;
    await supabase.from('profiles').update({
      target_companies: data.targetCompanies,
      prep_types: data.prepTypes,
      daily_goal: data.dailyGoal,
      onboarding_complete: true,
    }).eq('id', user.id);
    await fetchProfile(user.id);
  }, [user, supabase, fetchProfile]);

  const effectiveProfile = profile ?? DEFAULT_PROFILE;

  return (
    <UserContext.Provider value={{
      user,
      session,
      profile: effectiveProfile,
      role: effectiveProfile.role,
      isAuthenticated: !!user,
      isLoading,
      signIn,
      signUp,
      signOut,
      addXP,
      addCoins,
      spendCoins,
      incrementStreak,
      loseHeart,
      gainHeart,
      refreshProfile,
      onboardingComplete: effectiveProfile.onboarding_complete,
      completeOnboarding,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
