// Routes Store — Zustand state for route search results
import { create } from 'zustand';
import { ScoredRoute } from '../engine/scorer';

interface RoutesState {
    results: ScoredRoute[];
    selectedRoute: ScoredRoute | null;
    loading: boolean;
    error: string | null;
    setResults: (results: ScoredRoute[]) => void;
    setSelectedRoute: (route: ScoredRoute | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    clear: () => void;
}

export const useRoutesStore = create<RoutesState>((set) => ({
    results: [],
    selectedRoute: null,
    loading: false,
    error: null,

    setResults: (results) => set({ results }),
    setSelectedRoute: (route) => set({ selectedRoute: route }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    clear: () => set({ results: [], selectedRoute: null, error: null }),
}));
