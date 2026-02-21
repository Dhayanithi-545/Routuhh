import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { COLORS } from '../constants/theme';
import { supabase } from '../services/supabase/supabase.client';
import { useUserStore } from '../store/user.store';

export default function RootLayout() {
    const { setUser, setLoading } = useUserStore();

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });
        return () => subscription.unsubscribe();
    }, []);

    return (
        <>
            <StatusBar style="dark" backgroundColor="#fff" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#fff' } }}>
                <Stack.Screen name="splash/index" />
                <Stack.Screen name="onboarding/index" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="search/index" options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="results/index" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="route-detail/index" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="bus-detail/index" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="train-detail/index" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="flight-detail/index" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="cab-options/index" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="booking-redirect/index" options={{ animation: 'slide_from_bottom' }} />
            </Stack>
        </>
    );
}
