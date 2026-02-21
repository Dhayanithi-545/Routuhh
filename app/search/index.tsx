import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useSearchStore } from '../../store/search.store';
import { useRoutesStore } from '../../store/routes.store';
import { aggregateRoutes } from '../../engine/aggregator';
import { MAJOR_CITIES } from '../../constants/stations';

const OPT_OPTIONS = [
    { label: 'Fastest', value: 'fastest', icon: 'flash-outline' },
    { label: 'Cheapest', value: 'cheapest', icon: 'cash-outline' },
    { label: 'Balanced', value: 'balanced', icon: 'scale-outline' },
] as const;

export default function SearchScreen() {
    const router = useRouter();
    const { fromCity, toCity, date, optimizeBy, setFrom, setTo, setDate, setOptimizeBy, swap } = useSearchStore();
    const { setResults, setLoading, setError, clear } = useRoutesStore();

    const [activeInput, setActiveInput] = useState<'from' | 'to' | null>(null);
    const [query, setQuery] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Convert "YYYY-MM-DD" to Date object
    const currentDateObj = new Date(date);

    const filtered = MAJOR_CITIES.filter(c => c.toLowerCase().includes(query.toLowerCase())).slice(0, 5);

    const handleSelect = (city: string) => {
        if (activeInput === 'from') setFrom(city);
        else setTo(city);
        setActiveInput(null);
        setQuery('');
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            setDate(`${year}-${month}-${day}`);
        }
    };

    const handleSearch = async () => {
        if (!fromCity || !toCity) return;
        clear();
        setLoading(true);
        router.push('/results');
        try {
            const results = await aggregateRoutes({ fromCity, toCity, date, optimizeBy });
            setResults(results);
        } catch (e: any) {
            setError(e.message ?? 'Search failed');
        } finally {
            setLoading(false);
        }
    };

    const canSearch = fromCity && toCity && fromCity !== toCity;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Plan Journey</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {/* From / To Card */}
                <View style={styles.card}>
                    {/* From */}
                    <TouchableOpacity style={styles.inputRow} onPress={() => setActiveInput('from')}>
                        <Ionicons name="radio-button-on" size={16} color={COLORS.primary} />
                        <View style={styles.inputText}>
                            <Text style={styles.inputLabel}>FROM</Text>
                            <Text style={[styles.inputValue, !fromCity && styles.placeholder]}>
                                {fromCity || 'Select origin city'}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <View style={styles.separator} />

                    {/* Swap */}
                    <TouchableOpacity style={styles.swapBtn} onPress={swap}>
                        <Ionicons name="swap-vertical" size={20} color={COLORS.primary} />
                    </TouchableOpacity>

                    {/* To */}
                    <TouchableOpacity style={styles.inputRow} onPress={() => setActiveInput('to')}>
                        <Ionicons name="location" size={16} color={COLORS.accent} />
                        <View style={styles.inputText}>
                            <Text style={styles.inputLabel}>TO</Text>
                            <Text style={[styles.inputValue, !toCity && styles.placeholder]}>
                                {toCity || 'Select destination city'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* City Dropdown */}
                {activeInput && (
                    <View style={[styles.card, styles.dropdownCard]}>
                        <View style={styles.searchBox}>
                            <Ionicons name="search" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder={`Search ${activeInput === 'from' ? 'origin' : 'destination'}`}
                                placeholderTextColor={COLORS.textMuted}
                                value={query}
                                onChangeText={setQuery}
                                autoFocus
                            />
                        </View>
                        {filtered.map(city => (
                            <TouchableOpacity key={city} style={styles.cityRow} onPress={() => handleSelect(city)}>
                                <Ionicons name="business-outline" size={20} color={COLORS.textMuted} />
                                <Text style={styles.cityName}>{city}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Date */}
                <View style={styles.card}>
                    <Text style={styles.sectionLabel}>Travel Date</Text>
                    <TouchableOpacity style={styles.dateSelector} onPress={() => setShowDatePicker(true)}>
                        <Ionicons name="calendar-outline" size={22} color={COLORS.primary} />
                        <Text style={styles.dateText}>
                            {currentDateObj.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </Text>
                    </TouchableOpacity>
                </View>

                {showDatePicker && (
                    <DateTimePicker
                        value={currentDateObj}
                        mode="date"
                        display="default"
                        minimumDate={new Date()}
                        onChange={handleDateChange}
                        textColor={COLORS.textPrimary}
                    />
                )}

                {/* Optimize by */}
                <View style={styles.card}>
                    <Text style={styles.sectionLabel}>Priority</Text>
                    <View style={styles.optRow}>
                        {OPT_OPTIONS.map(o => {
                            const active = optimizeBy === o.value;
                            return (
                                <TouchableOpacity
                                    key={o.value}
                                    style={[styles.optChip, active && styles.optChipActive]}
                                    onPress={() => setOptimizeBy(o.value)}
                                >
                                    <Ionicons name={o.icon} size={18} color={active ? COLORS.primary : COLORS.textSecondary} />
                                    <Text style={[styles.optLabel, active && styles.optLabelActive]}>{o.label}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </ScrollView>

            {/* Search CTA */}
            <View style={styles.ctaWrapper}>
                <TouchableOpacity
                    style={[styles.cta, !canSearch && styles.ctaDisabled]}
                    onPress={handleSearch}
                    disabled={!canSearch}
                    activeOpacity={0.85}
                >
                    <Text style={styles.ctaText}>
                        {canSearch ? 'Search Routes' : 'Select destination'}
                    </Text>
                    {canSearch && <Ionicons name="arrow-forward" size={20} color="#fff" />}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgSurface },
    header: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
        paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border,
    },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.bgSurface, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
    content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 120 },
    card: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: SPACING.md, ...SHADOWS.card, borderWidth: 1, borderColor: COLORS.border },

    inputRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
    inputText: { flex: 1 },
    inputLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1, marginBottom: 4 },
    inputValue: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.textPrimary },
    placeholder: { color: COLORS.textMuted, fontWeight: '400' },
    separator: { height: 1, backgroundColor: COLORS.divider, marginHorizontal: 32 },
    swapBtn: {
        position: 'absolute', right: 16, top: '50%', zIndex: 10, marginTop: -18,
        backgroundColor: '#fff', width: 36, height: 36, borderRadius: 18,
        alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border,
        ...SHADOWS.card,
    },

    dropdownCard: { marginTop: -SPACING.sm, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
    searchBox: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.bgInput, padding: SPACING.sm, borderRadius: RADIUS.md, marginBottom: SPACING.sm },
    searchInput: { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.textPrimary, paddingVertical: 4 },
    cityRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    cityName: { fontSize: FONTS.sizes.md, color: COLORS.textPrimary, fontWeight: '500' },

    sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: SPACING.sm },
    dateSelector: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
    dateText: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.textPrimary },

    optRow: { flexDirection: 'row', gap: SPACING.sm },
    optChip: {
        flex: 1, paddingVertical: SPACING.sm, paddingHorizontal: 4, backgroundColor: '#fff',
        borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', gap: 6,
    },
    optChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
    optLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
    optLabelActive: { color: COLORS.primary },

    ctaWrapper: { position: 'absolute', bottom: 28, left: SPACING.lg, right: SPACING.lg },
    cta: {
        backgroundColor: COLORS.primary, borderRadius: RADIUS.full, padding: SPACING.lg,
        alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: SPACING.sm,
        shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, elevation: 8,
    },
    ctaDisabled: { backgroundColor: COLORS.textMuted, shadowOpacity: 0 },
    ctaText: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: '#fff' },
});
