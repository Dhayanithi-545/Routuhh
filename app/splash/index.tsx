import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase/supabase.client';

export default function SplashScreen() {
    const router = useRouter();
    const opacity = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(0.8)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
        ]).start();

        const timer = setTimeout(async () => {
            const { data: { session } } = await supabase.auth.getSession();
            router.replace(session ? '/(tabs)/home' : '/onboarding');
        }, 2200);

        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <Animated.View style={[styles.content, { opacity, transform: [{ scale }] }]}>
                <View style={styles.iconBox}>
                    <Ionicons name="map" size={48} color={COLORS.primary} />
                </View>
                <Text style={styles.appName}>Routuh</Text>
                <Text style={styles.tagline}>Smart Multi-Modal Travel</Text>
            </Animated.View>
            <Animated.View style={[styles.footer, { opacity }]}>
                <Text style={styles.footerText}>Train · Bus · Flight · Cab · Metro</Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: '#fff',
        alignItems: 'center', justifyContent: 'center',
    },
    content: { alignItems: 'center', gap: SPACING.md },
    iconBox: {
        width: 104, height: 104, borderRadius: 28,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.18, shadowRadius: 20, elevation: 8,
    },
    appName: {
        fontSize: 40, fontWeight: '800', color: COLORS.primary,
        letterSpacing: -1,
    },
    tagline: {
        fontSize: 16, color: COLORS.textSecondary, fontWeight: '500',
    },
    footer: {
        position: 'absolute', bottom: 52,
        paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
        backgroundColor: COLORS.bgSurface, borderRadius: 999,
    },
    footerText: {
        fontSize: 13, color: COLORS.textMuted, fontWeight: '500', letterSpacing: 0.3,
    },
});
