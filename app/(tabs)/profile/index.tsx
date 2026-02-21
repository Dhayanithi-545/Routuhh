import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, SPACING, RADIUS } from '../../../constants/theme';
import { signOut } from '../../../services/supabase/auth.service';
import { getProfile, upsertProfile } from '../../../services/supabase/profile.service';
import { useUserStore } from '../../../store/user.store';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, reset } = useUserStore();
    const [language, setLanguage] = useState<'en' | 'ta'>('en');
    const [travelPref, setTravelPref] = useState<'fastest' | 'cheapest' | 'balanced'>('balanced');

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const profile = await getProfile();
        if (profile) {
            setLanguage(profile.language);
            setTravelPref(profile.travel_preference);
        }
    };

    const handleSave = async () => {
        await upsertProfile({ language, travel_preference: travelPref, saved_places: [] });
    };

    const handleSignOut = async () => {
        await signOut();
        reset();
        router.replace('/onboarding');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Text style={styles.header}>👤 Profile</Text>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* User info */}
                {user && (
                    <View style={styles.card}>
                        <Text style={styles.emailLabel}>Signed in as</Text>
                        <Text style={styles.email}>{user.email ?? user.phone ?? 'User'}</Text>
                    </View>
                )}

                {/* Language */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Language</Text>
                    <View style={styles.toggleRow}>
                        {(['en', 'ta'] as const).map(lang => (
                            <TouchableOpacity
                                key={lang}
                                style={[styles.langChip, language === lang && styles.langChipActive]}
                                onPress={() => { setLanguage(lang); handleSave(); }}
                            >
                                <Text style={[styles.langText, language === lang && styles.langTextActive]}>
                                    {lang === 'en' ? '🇮🇳 English' : '🌺 தமிழ்'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Travel preference */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Default Travel Preference</Text>
                    {(['fastest', 'cheapest', 'balanced'] as const).map(pref => (
                        <TouchableOpacity
                            key={pref}
                            style={[styles.prefRow, travelPref === pref && styles.prefRowActive]}
                            onPress={() => { setTravelPref(pref); handleSave(); }}
                        >
                            <Text style={styles.prefEmoji}>
                                {pref === 'fastest' ? '⚡' : pref === 'cheapest' ? '💰' : '⚖️'}
                            </Text>
                            <Text style={[styles.prefLabel, travelPref === pref && styles.prefLabelActive]}>
                                {pref.charAt(0).toUpperCase() + pref.slice(1)}
                            </Text>
                            {travelPref === pref && <Text style={{ color: COLORS.primary, marginLeft: 'auto' }}>✓</Text>}
                        </TouchableOpacity>
                    ))}
                </View>

                {/* About */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>About RouteUU</Text>
                    <Text style={styles.aboutText}>
                        RouteUU is a travel intelligence layer for Tamil Nadu. It is NOT a booking platform. We aggregate train, bus, flight, and cab options to help you make better travel decisions.
                    </Text>
                    <Text style={[styles.aboutText, { marginTop: SPACING.sm, color: COLORS.textMuted }]}>
                        Version 1.0.0 — Built with ❤️ for Tamil Nadu
                    </Text>
                </View>

                {/* Sign out */}
                {user ? (
                    <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.85}>
                        <Text style={styles.signOutText}>Sign Out</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={styles.signInBtn} onPress={() => router.push('/onboarding')} activeOpacity={0.85}>
                        <Text style={styles.signInText}>Sign In to Save Trips</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark },
    header: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg },
    content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 40 },
    card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
    emailLabel: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    email: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
    sectionTitle: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.textPrimary, marginBottom: 4 },
    toggleRow: { flexDirection: 'row', gap: SPACING.sm },
    langChip: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.bgSurface, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
    langChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '20' },
    langText: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    langTextActive: { color: COLORS.primary },
    prefRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, p: SPACING.sm, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, borderWidth: 1, borderColor: 'transparent' } as any,
    prefRowActive: { borderColor: COLORS.primary + '40', backgroundColor: COLORS.primary + '10' },
    prefEmoji: { fontSize: 20 },
    prefLabel: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
    prefLabelActive: { color: COLORS.textPrimary },
    aboutText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
    signOutBtn: { backgroundColor: COLORS.error + '20', borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center', borderWidth: 1, borderColor: COLORS.error + '40' },
    signOutText: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.error },
    signInBtn: { backgroundColor: COLORS.primary + '20', borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center', borderWidth: 1, borderColor: COLORS.primary + '40' },
    signInText: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.primary },
});
