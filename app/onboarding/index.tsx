import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { upsertProfile } from '../../services/supabase/profile.service';
import { useUserStore } from '../../store/user.store';

const { width } = Dimensions.get('window');

const STEPS = [
    {
        key: 'language',
        title: 'Choose Your Language',
        subtitle: 'உங்கள் மொழியை தேர்வு செய்யுங்கள்',
        options: [
            { label: 'English', value: 'en', emoji: '🇮🇳' },
            { label: 'தமிழ்', value: 'ta', emoji: '🌺' },
        ],
    },
    {
        key: 'travel_preference',
        title: 'How do you like to travel?',
        subtitle: 'We\'ll rank routes based on your preference',
        options: [
            { label: 'Fastest Route', value: 'fastest', emoji: '⚡' },
            { label: 'Cheapest Route', value: 'cheapest', emoji: '💰' },
            { label: 'Best Balance', value: 'balanced', emoji: '⚖️' },
        ],
    },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const { setProfile } = useUserStore();
    const [step, setStep] = useState(0);
    const [selected, setSelected] = useState<Record<string, string>>({ language: 'en', travel_preference: 'balanced' });

    const currentStep = STEPS[step];
    const isLast = step === STEPS.length - 1;

    const handleNext = async () => {
        if (isLast) {
            try {
                await upsertProfile({
                    language: selected.language as 'en' | 'ta',
                    travel_preference: selected.travel_preference as any,
                    saved_places: [],
                });
            } catch (_) { /* skip if not authed yet */ }
            router.replace('/(tabs)/home');
        } else {
            setStep(s => s + 1);
        }
    };

    return (
        <View style={styles.container}>
            {/* Background glow */}
            <View style={styles.glow} />

            {/* Step indicators */}
            <View style={styles.stepRow}>
                {STEPS.map((_, i) => (
                    <View key={i} style={[styles.stepDot, i === step && styles.stepDotActive]} />
                ))}
            </View>

            {/* Content */}
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>{currentStep.title}</Text>
                <Text style={styles.subtitle}>{currentStep.subtitle}</Text>

                <View style={styles.optionsRow}>
                    {currentStep.options.map(opt => {
                        const isSelected = selected[currentStep.key] === opt.value;
                        return (
                            <TouchableOpacity
                                key={opt.value}
                                style={[styles.option, isSelected && styles.optionSelected]}
                                onPress={() => setSelected(s => ({ ...s, [currentStep.key]: opt.value }))}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                                <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                                    {opt.label}
                                </Text>
                                {isSelected && <View style={styles.optionCheck}><Text style={{ color: '#fff', fontSize: 12 }}>✓</Text></View>}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

            {/* CTA */}
            <TouchableOpacity style={styles.cta} onPress={handleNext} activeOpacity={0.85}>
                <Text style={styles.ctaText}>{isLast ? 'Get Started 🚀' : 'Continue →'}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark, paddingHorizontal: SPACING.lg },
    glow: {
        position: 'absolute', width: 260, height: 260, borderRadius: 130,
        backgroundColor: COLORS.primary, opacity: 0.07, top: 40, alignSelf: 'center',
    },
    stepRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 70, marginBottom: SPACING.xl },
    stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
    stepDotActive: { width: 24, backgroundColor: COLORS.primary },
    content: { paddingBottom: 120 },
    title: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xxl, color: COLORS.textPrimary, textAlign: 'center', lineHeight: 34 },
    subtitle: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm, marginBottom: SPACING.xl },
    optionsRow: { gap: SPACING.md },
    option: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
        backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg,
        borderWidth: 1.5, borderColor: COLORS.border,
    },
    optionSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '18' },
    optionEmoji: { fontSize: 28 },
    optionLabel: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.lg, color: COLORS.textSecondary, flex: 1 },
    optionLabelSelected: { color: COLORS.textPrimary },
    optionCheck: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    cta: {
        position: 'absolute', bottom: 48, left: SPACING.lg, right: SPACING.lg,
        backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center',
        shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 10,
    },
    ctaText: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.lg, color: '#fff', letterSpacing: 0.5 },
});
