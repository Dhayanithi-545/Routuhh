import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, TRANSPORT_MODE_META } from '../../constants/theme';
import { useSearchStore } from '../../store/search.store';
import { useRoutesStore } from '../../store/routes.store';
import { ScoredRoute } from '../../engine/scorer';
import { formatDuration, getRiskLabel, getRiskColor } from '../../utils/time';
import { formatINRShort } from '../../utils/currency';

const { width } = Dimensions.get('window');

type TabType = 'bus' | 'train' | 'flight';

const TABS: { id: TabType; label: string; icon: any }[] = [
    { id: 'bus', label: 'Bus Options', icon: 'bus-outline' },
    { id: 'train', label: 'Trains', icon: 'train-outline' },
    { id: 'flight', label: 'Flights', icon: 'airplane-outline' },
];

const RouteCard = ({ route, onPress }: { route: ScoredRoute; onPress: () => void }) => {
    const modes = [...new Set(route.segments.map(s => s.edge.mode))];
    const riskColor = getRiskColor(route.riskLevel);

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
            <View style={styles.cardHeader}>
                <View style={styles.modesRow}>
                    {modes.map((mode, i) => (
                        <View key={mode} style={styles.modeItem}>
                            <View style={[styles.modeIconBg, { backgroundColor: TRANSPORT_MODE_META[mode].color + '15' }]}>
                                <Ionicons name={TRANSPORT_MODE_META[mode].icon as any} size={16} color={TRANSPORT_MODE_META[mode].color} />
                            </View>
                            {i < modes.length - 1 && <Ionicons name="chevron-forward" size={12} color={COLORS.textMuted} style={styles.modeArrow} />}
                        </View>
                    ))}
                </View>
                <View style={[styles.riskBadge, { backgroundColor: riskColor + '15', borderColor: riskColor + '30' }]}>
                    <Text style={[styles.riskText, { color: riskColor }]}>{getRiskLabel(route.riskLevel)}</Text>
                </View>
            </View>

            <View style={styles.statsRow}>
                <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Duration</Text>
                    <Text style={styles.statValue}>{formatDuration(route.totalDurationMinutes)}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Est. Cost</Text>
                    <Text style={styles.statValue}>{formatINRShort(route.totalCostINR)}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Transfers</Text>
                    <Text style={styles.statValue}>{route.transfers}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default function ResultsScreen() {
    const router = useRouter();
    const { fromCity, toCity, date } = useSearchStore();
    const { results, loading, error, setSelectedRoute } = useRoutesStore();
    const [activeTab, setActiveTab] = useState<TabType>('bus');

    // Group routes by primary mode
    const categorizedRoutes = useMemo(() => {
        const grouped: Record<TabType, ScoredRoute[]> = { bus: [], train: [], flight: [] };

        results.forEach(route => {
            const modes = new Set(route.segments.map(s => s.edge.mode));
            if (modes.has('flight')) {
                grouped.flight.push(route);
            } else if (modes.has('train')) {
                grouped.train.push(route);
            } else {
                grouped.bus.push(route);
            }
        });

        return grouped;
    }, [results]);

    const displayedRoutes = categorizedRoutes[activeTab];

    const handleSelectRoute = (route: ScoredRoute) => {
        setSelectedRoute(route);
        router.push('/route-detail');
    };

    const formattedDate = new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerRoute}>{fromCity} <Ionicons name="arrow-forward" size={14} color={COLORS.textSecondary} /> {toCity}</Text>
                    <Text style={styles.headerDate}>{formattedDate}</Text>
                </View>
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                {TABS.map(tab => {
                    const isActive = activeTab === tab.id;
                    const count = categorizedRoutes[tab.id].length;
                    return (
                        <TouchableOpacity
                            key={tab.id}
                            style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                            onPress={() => setActiveTab(tab.id)}
                        >
                            <Ionicons name={tab.icon} size={18} color={isActive ? COLORS.primary : COLORS.textSecondary} />
                            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                                {tab.label}
                            </Text>
                            {!loading && count > 0 && (
                                <View style={[styles.badge, isActive && styles.badgeActive]}>
                                    <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>{count}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Content */}
            <View style={styles.content}>
                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.emptyText}>Fetching live travel options...</Text>
                    </View>
                ) : error ? (
                    <View style={styles.center}>
                        <Ionicons name="warning-outline" size={48} color={COLORS.error} />
                        <Text style={styles.errorText}>Something went wrong</Text>
                        <Text style={styles.emptySub}>{error}</Text>
                    </View>
                ) : displayedRoutes.length === 0 ? (
                    <View style={styles.center}>
                        <Ionicons name="search-outline" size={48} color={COLORS.textMuted} />
                        <Text style={styles.emptyText}>No {activeTab}s found</Text>
                        <Text style={styles.emptySub}>Try selecting a different mode or date.</Text>
                    </View>
                ) : (
                    <FlatList
                        data={displayedRoutes}
                        keyExtractor={(_, i) => String(i)}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <RouteCard route={item} onPress={() => handleSelectRoute(item)} />
                        )}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgSurface },

    header: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
        paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
        backgroundColor: '#fff',
    },
    backBtn: { padding: 4 },
    headerTextContainer: { flex: 1 },
    headerRoute: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -0.5 },
    headerDate: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500', marginTop: 2 },

    tabContainer: {
        flexDirection: 'row', backgroundColor: '#fff',
        borderBottomWidth: 1, borderBottomColor: COLORS.border,
        paddingHorizontal: SPACING.sm,
    },
    tabBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        paddingVertical: SPACING.md, borderBottomWidth: 2, borderBottomColor: 'transparent',
    },
    tabBtnActive: { borderBottomColor: COLORS.primary },
    tabLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
    tabLabelActive: { color: COLORS.primary },
    badge: { backgroundColor: COLORS.bgInput, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
    badgeActive: { backgroundColor: COLORS.primary + '20' },
    badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
    badgeTextActive: { color: COLORS.primary },

    content: { flex: 1 },
    list: { padding: SPACING.md, gap: SPACING.md },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, padding: SPACING.xl },
    emptyText: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.textPrimary, marginTop: 8 },
    emptySub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
    errorText: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.error, marginTop: 8 },

    card: {
        backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: SPACING.md,
        borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.card,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },

    modesRow: { flexDirection: 'row', alignItems: 'center' },
    modeItem: { flexDirection: 'row', alignItems: 'center' },
    modeIconBg: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    modeArrow: { marginHorizontal: 4 },

    riskBadge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.full },
    riskText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },

    statsRow: { flexDirection: 'row', backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.md, padding: SPACING.sm },
    statBox: { flex: 1, alignItems: 'flex-start', paddingHorizontal: SPACING.sm },
    statLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', marginBottom: 2 },
    statValue: { fontSize: FONTS.sizes.md, color: COLORS.textPrimary, fontWeight: '700' },
    statDivider: { width: 1, backgroundColor: COLORS.border, marginVertical: 4 },
});
