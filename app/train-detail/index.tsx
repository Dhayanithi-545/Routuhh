import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useRoutesStore } from '../../store/routes.store';
import { formatDuration, formatTime } from '../../utils/time';
import { formatINRShort } from '../../utils/currency';
import { DEEPLINKS } from '../../constants/deeplinks';
import { Linking } from 'react-native';

export default function TrainDetailScreen() {
    const router = useRouter();
    const { selectedRoute } = useRoutesStore();

    const trainSeg = selectedRoute?.segments.find(s => s.edge.mode === 'train');
    const edge = trainSeg?.edge;
    const meta = edge?.metadata as any;

    const handleBook = () => {
        const from = meta?.fromStation ?? 'MAS';
        const to = meta?.toStation ?? 'MDU';
        const url = DEEPLINKS.irctcBook(from, to, '');
        Linking.openURL(url);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.back}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>🚆 Train Details</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {edge ? (
                    <>
                        <View style={styles.card}>
                            <Text style={styles.trainName}>{meta?.trainName ?? 'Train'}</Text>
                            <Text style={styles.trainNo}>#{edge.trainNumber}</Text>

                            <View style={styles.timesRow}>
                                <View>
                                    <Text style={styles.time}>{edge.departureTime}</Text>
                                    <Text style={styles.station}>{edge.fromNode.replace('city:', '')}</Text>
                                </View>
                                <View style={styles.midSection}>
                                    <Text style={styles.arrow}>────</Text>
                                    <Text style={styles.duration}>{formatDuration(edge.durationMinutes)}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={styles.time}>{edge.arrivalTime}</Text>
                                    <Text style={styles.station}>{edge.toNode.replace('city:', '')}</Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.card}>
                            <Text style={styles.sectionTitle}>Available Classes</Text>
                            <View style={styles.classesRow}>
                                {(meta?.classes ?? ['SL', '3A']).map((cls: string) => (
                                    <View key={cls} style={styles.classChip}>
                                        <Text style={styles.classText}>{cls}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>

                        <View style={styles.card}>
                            <InfoRow label="Estimated Fare" value={formatINRShort(edge.costINR)} />
                            <InfoRow label="Runs On" value={meta?.runsOn ?? 'Daily'} />
                            <InfoRow label="Distance" value={meta?.distance ? `${meta.distance} km` : 'N/A'} />
                            <InfoRow label="Operator" value="Indian Railways" />
                        </View>

                        <View style={[styles.card, styles.noteCard]}>
                            <Text style={styles.noteText}>
                                ℹ️ Seat availability and actual fares are on IRCTC. RouteUU provides estimates only.
                            </Text>
                        </View>
                    </>
                ) : (
                    <Text style={styles.noDataText}>No train segment found in this route.</Text>
                )}
            </ScrollView>

            <TouchableOpacity style={styles.bookBtn} onPress={handleBook} activeOpacity={0.85}>
                <Text style={styles.bookBtnText}>Book on IRCTC →</Text>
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
    trainName: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary },
    trainNo: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textMuted },
    timesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.md },
    time: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xxl, color: COLORS.textPrimary },
    station: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 4 },
    midSection: { alignItems: 'center' },
    arrow: { color: COLORS.train, letterSpacing: 2 },
    duration: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.train, marginTop: 4 },
    sectionTitle: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.textPrimary, marginBottom: 8 },
    classesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    classChip: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: COLORS.train + '20', borderRadius: RADIUS.full },
    classText: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.train },
    noteCard: { backgroundColor: COLORS.bgSurface },
    noteText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
    noDataText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', paddingTop: 48 },
    bookBtn: {
        position: 'absolute', bottom: 32, left: SPACING.lg, right: SPACING.lg,
        backgroundColor: COLORS.train, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center',
        shadowColor: COLORS.train, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, elevation: 8,
    },
    bookBtnText: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.md, color: '#fff' },
});
