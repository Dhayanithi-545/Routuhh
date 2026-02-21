import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, TRANSPORT_MODE_META } from '../../constants/theme';
import { useRoutesStore } from '../../store/routes.store';
import { useSearchStore } from '../../store/search.store';
import { formatDuration, formatTime, calculateRisk, getRiskColor, getRiskLabel } from '../../utils/time';
import { formatINRShort } from '../../utils/currency';

const MODE_EMOJI: Record<string, string> = {
    train: '🚆', bus: '🚌', flight: '✈️', cab: '🚗', metro: '🚇',
};

export default function RouteDetailScreen() {
    const router = useRouter();
    const { selectedRoute } = useRoutesStore();
    const { fromCity, toCity } = useSearchStore();

    if (!selectedRoute) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Text style={styles.errorText}>No route selected.</Text>
            </SafeAreaView>
        );
    }

    const riskColor = getRiskColor(selectedRoute.riskLevel);

    const goToDetail = (mode: string) => {
        const routes: Record<string, string> = {
            train: '/train-detail',
            bus: '/bus-detail',
            flight: '/flight-detail',
            cab: '/cab-options',
        };
        if (routes[mode]) router.push(routes[mode] as any);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.back}>←</Text>
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>{fromCity} → {toCity}</Text>
                    <Text style={styles.headerSub}>
                        {formatDuration(selectedRoute.totalDurationMinutes)} · {formatINRShort(selectedRoute.totalCostINR)} · {selectedRoute.transfers} transfer{selectedRoute.transfers !== 1 ? 's' : ''}
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Risk banner */}
                <View style={[styles.riskBanner, { backgroundColor: riskColor + '18', borderColor: riskColor + '40' }]}>
                    <Text style={[styles.riskText, { color: riskColor }]}>
                        {getRiskLabel(selectedRoute.riskLevel)} · Min connection buffer: {selectedRoute.minBufferMinutes}m
                    </Text>
                </View>

                {/* Legs */}
                {selectedRoute.segments.map((seg, i) => {
                    const edge = seg.edge;
                    const meta = TRANSPORT_MODE_META[edge.mode];
                    const bufferToNext = i < selectedRoute.segments.length - 1
                        ? getBuffer(edge.arrivalTime, selectedRoute.segments[i + 1].edge.departureTime)
                        : null;

                    return (
                        <View key={edge.id}>
                            {/* Leg card */}
                            <TouchableOpacity
                                style={[styles.legCard, { borderLeftColor: meta.color, borderLeftWidth: 3 }]}
                                onPress={() => goToDetail(edge.mode)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.legHeader}>
                                    <View style={[styles.modeChip, { backgroundColor: meta.color + '20' }]}>
                                        <Text>{MODE_EMOJI[edge.mode] ?? '🚌'}</Text>
                                        <Text style={[styles.modeChipLabel, { color: meta.color }]}>{meta.label}</Text>
                                    </View>
                                    {edge.operator && (
                                        <Text style={styles.operatorText}>{edge.operator}</Text>
                                    )}
                                </View>

                                <View style={styles.legRoute}>
                                    <View>
                                        <Text style={styles.depTime}>{edge.departureTime}</Text>
                                        <Text style={styles.stationName}>{edge.fromNode.replace('city:', '').replace('airport:', '').replace('station:', '')}</Text>
                                    </View>
                                    <View style={styles.legMiddle}>
                                        <Text style={styles.duration}>{formatDuration(edge.durationMinutes)}</Text>
                                        <View style={styles.legLine}>
                                            <View style={[styles.legDot, { backgroundColor: meta.color }]} />
                                            <View style={[styles.legConnector, { backgroundColor: meta.color + '40' }]} />
                                            <View style={[styles.legDot, { backgroundColor: meta.color }]} />
                                        </View>
                                        <Text style={styles.fare}>{formatINRShort(edge.costINR)}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={styles.arrTime}>{edge.arrivalTime}</Text>
                                        <Text style={styles.stationName}>{edge.toNode.replace('city:', '').replace('airport:', '').replace('station:', '')}</Text>
                                    </View>
                                </View>

                                {edge.trainNumber && (
                                    <Text style={styles.trainNo}>Train #{edge.trainNumber}</Text>
                                )}
                                {edge.flightNumber && (
                                    <Text style={styles.trainNo}>Flight {edge.flightNumber}</Text>
                                )}

                                <Text style={styles.tapHint}>Tap for details →</Text>
                            </TouchableOpacity>

                            {/* Buffer indicator between legs */}
                            {bufferToNext !== null && (
                                <View style={[styles.buffer, getRiskColor(calculateRisk(bufferToNext)) && {}]}>
                                    <Text style={{ fontSize: 14 }}>
                                        {bufferToNext < 15 ? '⚠️' : '✅'}
                                    </Text>
                                    <Text style={styles.bufferText}>{bufferToNext}m connection time</Text>
                                </View>
                            )}
                        </View>
                    );
                })}

                {/* Book All CTA */}
                <TouchableOpacity
                    style={styles.bookBtn}
                    onPress={() => router.push('/booking-redirect')}
                    activeOpacity={0.85}
                >
                    <Text style={styles.bookBtnText}>📲  Book All Segments</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

function getBuffer(arrTime: string, depTime: string): number {
    const parse = (t: string) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + (m || 0);
    };
    let gap = parse(depTime) - parse(arrTime);
    if (gap < 0) gap += 24 * 60;
    return gap;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark },
    errorText: { color: COLORS.textSecondary, padding: 32, fontFamily: FONTS.regular, fontSize: FONTS.sizes.md },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    back: { color: COLORS.textPrimary, fontSize: 20, padding: 4 },
    headerTitle: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
    headerSub: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 48 },
    riskBanner: { borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1 },
    riskText: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm },
    legCard: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg, gap: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
    legHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    modeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.full },
    modeChipLabel: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm },
    operatorText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    legRoute: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    depTime: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary },
    arrTime: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary },
    stationName: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 2, maxWidth: 90 },
    legMiddle: { alignItems: 'center', gap: 4 },
    duration: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
    legLine: { flexDirection: 'row', alignItems: 'center', gap: 0 },
    legDot: { width: 8, height: 8, borderRadius: 4 },
    legConnector: { width: 48, height: 2 },
    fare: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.xs, color: COLORS.accent },
    trainNo: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
    tapHint: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.primary, textAlign: 'right' },
    buffer: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg },
    bufferText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    bookBtn: {
        backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.md,
        shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, elevation: 8,
    },
    bookBtnText: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.md, color: '#fff' },
});
