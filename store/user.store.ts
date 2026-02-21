// User Store — Zustand state for auth and user preferences
import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import type { UserProfile } from '../services/supabase/profile.service';

interface UserState {
    user: User | null;
    profile: UserProfile | null;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    setProfile: (profile: UserProfile | null) => void;
    setLoading: (loading: boolean) => void;
    reset: () => void;
}

export const useUserStore = create<UserState>((set) => ({
    user: null,
    profile: null,
    isLoading: true,

    setUser: (user) => set({ user }),
    setProfile: (profile) => set({ profile }),
    setLoading: (isLoading) => set({ isLoading }),
    reset: () => set({ user: null, profile: null, isLoading: false }),
}));
