// Trips Service — save and retrieve user trips from Supabase
import { supabase } from './supabase.client';

export interface SavedTrip {
    id?: string;
    user_id?: string;
    from_name: string;
    to_name: string;
    travel_date: string;
    route_json: object;
    created_at?: string;
}

export const saveTrip = async (trip: SavedTrip) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    return await supabase.from('saved_trips').insert({
        ...trip,
        user_id: user.id,
    });
};

export const getUserTrips = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: [], error: null };

    return await supabase
        .from('saved_trips')
        .select('*')
        .eq('user_id', user.id)
        .order('travel_date', { ascending: true });
};

export const deleteTrip = async (tripId: string) => {
    return await supabase.from('saved_trips').delete().eq('id', tripId);
};
