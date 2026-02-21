import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useRoutesStore } from '../../store/routes.store';
import { formatDuration } from '../../utils/time';
import { formatINRShort } from '../../utils/currency';
import { DEEPLINKS } from '../../constants/deeplinks';

export default function FlightDetailScreen() {
    const router = useRouter();
    const { selectedRoute } = useRoutesStore();
    const seg = selectedRoute?.segments.find(s => s.edge.mode === 'flight');
    const edge = seg?.edge;
    const meta = edge?.metadata as any;

    const handleBook = () => {
        Linking.openURL(DEEPLINKS.googleFlights(meta?.departureIata ?? 'MAA', meta?.arrivalIata ?? 'IXM', ''));
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>←</Text></TouchableOpacity>
                <Text style={styles.headerTitle}>✈️ Flight Details</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {edge ? (
                    <>
                        <View style={styles.card}>
                            <Text style={styles.airline}>{meta?.airline ?? 'Airline'}</Text>
                            <Text style={styles.flightNo}>{edge.flightNumber}</Text>
                            <View style={styles.timesRow}>
                                <View>
                                    <Text style={styles.time}>{edge.departureTime?.substring(11, 16) ?? '--:--'}</Text>
                                    <Text style={styles.station}>{meta?.departureIata ?? edge.fromNode.replace('airport:', '')}</Text>
                                    {meta?.departureTerminal && <Text style={styles.terminal}>Terminal {meta.departureTerminal}</Text>}
                                </View>
                                <View style={styles.mid}>
                                    <Text style={{ color: COLORS.flight }}>──✈──</Text>
                                    <Text style={styles.dur}>{formatDuration(edge.durationMinutes)}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={styles.time}>{edge.arrivalTime?.substring(11, 16) ?? '--:--'}</Text>
                                    <Text style={styles.station}>{meta?.arrivalIata ?? edge.toNode.replace('airport:', '')}</Text>
                                    {meta?.arrivalTerminal && <Text style={styles.terminal}>Terminal {meta.arrivalTerminal}</Text>}
                                </View>
                            </View>
                        </View>

                        <View style={styles.card}>
                            <InfoRow label="Status" value={meta?.status ?? 'Scheduled'} />
                            <InfoRow label="Delay" value={meta?.delayMinutes ? `${meta.delayMinutes} min` : 'On Time'} />
                            <InfoRow label="Est. Fare" value={formatINRShort(edge.costINR)} />
                        </View>

                        <View style={[styles.card, styles.noteCard]}>
                            <Text style={styles.noteText}>
                                ℹ️ Prices are estimates. Book via MakeMyTrip or Google Flights for actual fares and availability.
                            </Text>
                        </View>
                    </>
                ) : (
                    <Text style={styles.noData}>No flight segment in this route.</Text>
                )}
            </ScrollView>

            <TouchableOpacity style={styles.bookBtn} onPress={handleBook} activeOpacity={0.85}>
                <Text style={styles.bookBtnText}>Search on Google Flights →</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
    <View style={infoS.row}>
        <Text style={infoS.label}>{label}</Text>
        <Text style={infoS.value}>{value}</Text>
    </View>
);
const infoS = StyleSheet.create({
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
    airline: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary },
    flightNo: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.flight },
    timesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.md },
    time: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xxl, color: COLORS.textPrimary },
    station: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.flight, marginTop: 4 },
    terminal: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
    mid: { alignItems: 'center', gap: 4 },
    dur: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.flight },
    noteCard: { backgroundColor: COLORS.bgSurface },
    noteText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
    noData: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', paddingTop: 48 },
    bookBtn: {
        position: 'absolute', bottom: 32, left: SPACING.lg, right: SPACING.lg,
        backgroundColor: COLORS.flight, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center',
        shadowColor: COLORS.flight, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, elevation: 8,
    },
    bookBtnText: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.md, color: '#fff' },
});
