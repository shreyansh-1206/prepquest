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
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error: string | null }>;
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
  daily_minutes_spent: 0,
  onboarding_complete: false,
  last_streak_update: new Date().toISOString(),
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
    // Use getUser() instead of getSession() to ensure we get true server-validated state,
    // rather than potentially stale/expired local storage tokens.
    supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (error || !user) {
        setUser(null);
        setSession(null);
        setProfile(null);
      } else {
        setUser(user);
        // Best effort to get session just for the token if needed by other tools
        supabase.auth.getSession().then(({ data }) => setSession(data.session));
        fetchProfile(user.id);
      }
      setIsLoading(false);
    });

    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) fetchProfile(s.user.id);
      else { setProfile(null); setIsLoading(false); }
    });

    // Real-time profile updates
    let profileSub: any = null;
    if (user) {
      profileSub = supabase
        .channel(`profile-${user.id}`)
        .on('postgres_changes', { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'profiles',
          filter: `id=eq.${user.id}`
        }, (payload) => {
          if (payload.new) {
            setProfile(current => {
              if (JSON.stringify(current) === JSON.stringify(payload.new)) return current;
              return payload.new as Profile;
            });
          }
        })
        .subscribe();
    }

    return () => {
      authSub.unsubscribe();
      if (profileSub) supabase.removeChannel(profileSub);
    };
  }, [supabase, fetchProfile, user?.id]);

  // 1. Daily Reset & Streak Logic
  useEffect(() => {
    if (!profile?.id || !user) return;

    const checkDailyReset = async () => {
      const lastActive = new Date(profile.last_active);
      const now = new Date();
      
      const isNewDay = lastActive.getUTCDate() !== now.getUTCDate() || 
                       lastActive.getUTCMonth() !== now.getUTCMonth() ||
                       lastActive.getUTCFullYear() !== now.getUTCFullYear();

      if (isNewDay) {
        const updates: Partial<Profile> = {
          daily_minutes_spent: 0,
          last_active: now.toISOString()
        };

        const diffTime = Math.abs(now.getTime() - lastActive.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 1) {
          updates.streak = 0;
        }

        await supabase.from('profiles').update(updates).eq('id', user.id);
        setProfile(prev => prev ? { ...prev, ...updates } : prev);
      }
    };

    checkDailyReset();
  }, [profile?.id, user?.id, supabase]);

  // 2. Active Session Study Timer
  useEffect(() => {
    if (!profile?.id || !user || !profile?.onboarding_complete) return;

    const timer = setInterval(async () => {
      if (document.visibilityState === 'visible') {
        const newMinutes = (profile.daily_minutes_spent || 0) + 1;
        const updates: Partial<Profile> = {
          daily_minutes_spent: newMinutes,
          last_active: new Date().toISOString()
        };

        // Check if goal just reached
        if (newMinutes === profile.daily_goal) {
          updates.streak = (profile.streak || 0) + 1;
          updates.longest_streak = Math.max(profile.longest_streak || 0, (profile.streak || 0) + 1);
          updates.last_streak_update = updates.last_active;
          
          // Send goal achievement notification
          await supabase.from('notifications').insert({
            user_id: user.id,
            title: 'Daily Goal Reached! 🎯',
            body: `Amazing! You've hit your ${profile.daily_goal} minute target and extended your streak!`,
            type: 'streak'
          });
        }

        // Optimistic update
        setProfile(prev => prev ? { ...prev, ...updates } : prev);
        
        // Persist to DB (Sync every minute to ensure accuracy)
        await supabase.from('profiles').update(updates).eq('id', user.id);
      }
    }, 60000);

    return () => clearInterval(timer);
  }, [profile?.id, user?.id, profile?.daily_minutes_spent, profile?.daily_goal, profile?.streak, profile?.onboarding_complete, profile?.longest_streak, supabase]);

  const signIn = async (email: string, password: string) => {
    if (!email.toLowerCase().trim().endsWith('@kiet.edu')) {
      return { error: 'Access restricted: Only @kiet.edu email addresses are allowed.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!email.toLowerCase().trim().endsWith('@kiet.edu')) {
      return { error: 'Access restricted: Only @kiet.edu email addresses are allowed.' };
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: provider === 'google' ? { hd: 'kiet.edu' } : undefined,
      },
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    window.location.href = '/login';
  };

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
      signInWithOAuth,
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
      {isLoading ? (
        <div className="fixed inset-0 bg-[#080915] flex items-center justify-center z-[9999]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-500 animate-pulse flex items-center justify-center text-white font-bold text-xl">P</div>
            <div className="h-1 w-32 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: '60%' }} />
            </div>
          </div>
        </div>
      ) : children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
