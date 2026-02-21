// Search Store — Zustand state for trip search parameters
import { create } from 'zustand';
import { OptimizeBy } from '../engine/dijkstra';

export interface SearchState {
    fromCity: string;
    toCity: string;
    date: string;          // YYYY-MM-DD
    optimizeBy: OptimizeBy;
    setFrom: (city: string) => void;
    setTo: (city: string) => void;
    setDate: (date: string) => void;
    setOptimizeBy: (pref: OptimizeBy) => void;
    swap: () => void;
    reset: () => void;
}

const today = new Date().toISOString().split('T')[0];

export const useSearchStore = create<SearchState>((set, get) => ({
    fromCity: '',
    toCity: '',
    date: today,
    optimizeBy: 'balanced',

    setFrom: (city) => set({ fromCity: city }),
    setTo: (city) => set({ toCity: city }),
    setDate: (date) => set({ date }),
    setOptimizeBy: (pref) => set({ optimizeBy: pref }),

    swap: () => {
        const { fromCity, toCity } = get();
        set({ fromCity: toCity, toCity: fromCity });
    },

    reset: () => set({ fromCity: '', toCity: '', date: today, optimizeBy: 'balanced' }),
}));
