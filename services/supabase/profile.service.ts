// Profile Service — user preferences and saved places
import { supabase } from './supabase.client';

export interface UserProfile {
    id?: string;
    language: 'en' | 'ta';
    travel_preference: 'fastest' | 'cheapest' | 'balanced';
    saved_places: SavedPlace[];
}

export interface SavedPlace {
    label: string;   // e.g. "Home", "College", "Work"
    name: string;
    lat: number;
    lng: number;
}

export const getProfile = async (): Promise<UserProfile | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    return data ?? null;
};

export const upsertProfile = async (profile: Partial<UserProfile>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    return await supabase.from('profiles').upsert({
        id: user.id,
        ...profile,
    });
};
