import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useRoutesStore } from '../../store/routes.store';
import { formatDuration } from '../../utils/time';
import { formatINRShort } from '../../utils/currency';
import { DEEPLINKS } from '../../constants/deeplinks';

export default function BusDetailScreen() {
    const router = useRouter();
    const { selectedRoute } = useRoutesStore();
    const busSeg = selectedRoute?.segments.find(s => s.edge.mode === 'bus');
    const edge = busSeg?.edge;
    const meta = edge?.metadata as any;

    const handleBook = () => {
        const from = edge?.fromNode.replace('city:', '') ?? 'Chennai';
        const to = edge?.toNode.replace('city:', '') ?? 'Madurai';
        const today = new Date().toISOString().split('T')[0];
        Linking.openURL(DEEPLINKS.redBusBook(from, to, today));
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.back}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>🚌 Bus Details</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {edge ? (
                    <>
                        <View style={styles.card}>
                            <Text style={styles.routeName}>{meta?.routeName ?? 'Express Bus'}</Text>
                            <Text style={styles.operator}>{meta?.operator ?? 'TNSTC'}</Text>
                            <View style={styles.timesRow}>
                                <View>
                                    <Text style={styles.time}>{edge.departureTime}</Text>
                                    <Text style={styles.station}>{meta?.fromStop?.name ?? edge.fromNode.replace('city:', '')}</Text>
                                </View>
                                <View style={styles.midSection}>
                                    <Text style={{ color: COLORS.bus }}>────</Text>
                                    <Text style={styles.duration}>{formatDuration(edge.durationMinutes)}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={styles.time}>{edge.arrivalTime}</Text>
                                    <Text style={styles.station}>{meta?.toStop?.name ?? edge.toNode.replace('city:', '')}</Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.card}>
                            <InfoRow label="Estimated Fare" value={formatINRShort(edge.costINR)} />
                            <InfoRow label="Bus Type" value={meta?.busType ?? 'Express'} />
                            <InfoRow label="Operator" value={meta?.operator ?? 'TNSTC'} />
                        </View>

                        <View style={[styles.card, styles.noteCard]}>
                            <Text style={styles.noteText}>
                                ℹ️ Live seat availability is not available for free. Schedule may vary. Book via RedBus for confirmed seats.
                            </Text>
                        </View>
                    </>
                ) : (
                    <Text style={styles.noData}>No bus segment in this route.</Text>
                )}
            </ScrollView>

            <TouchableOpacity style={styles.bookBtn} onPress={handleBook} activeOpacity={0.85}>
                <Text style={styles.bookBtnText}>Book on RedBus →</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
    <View style={infoStyles.row}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={infoStyles.value}>{value}</Text>
    </View>
);
const infoStyles = StyleSheet.create({
    row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    label: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    value: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.textPrimary },
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    back: { color: COLORS.textPrimary, fontSize: 20 },
    headerTitle: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
    content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 100 },
    card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg, gap: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
    routeName: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary },
    operator: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.bus },
    timesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.md },
    time: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xxl, color: COLORS.textPrimary },
    station: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 4, maxWidth: 100 },
    midSection: { alignItems: 'center', gap: 4 },
    duration: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.bus },
    noteCard: { backgroundColor: COLORS.bgSurface },
    noteText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
    noData: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', paddingTop: 48 },
    bookBtn: {
        position: 'absolute', bottom: 32, left: SPACING.lg, right: SPACING.lg,
        backgroundColor: COLORS.bus, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center',
        shadowColor: COLORS.bus, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, elevation: 8,
    },
    bookBtnText: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.md, color: '#fff' },
});
