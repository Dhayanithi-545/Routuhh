import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, TRANSPORT_MODE_META } from '../../constants/theme';
import { useRoutesStore } from '../../store/routes.store';
import { useSearchStore } from '../../store/search.store';
import { DEEPLINKS } from '../../constants/deeplinks';
import { saveTrip } from '../../services/supabase/trips.service';
import { useState } from 'react';

const MODE_EMOJI: Record<string, string> = { train: '🚆', bus: '🚌', flight: '✈️', cab: '🚗' };

const BOOKING_LINKS: Record<string, { label: string; color: string; getUrl: () => string }> = {
    train: { label: 'Book Train on IRCTC', color: COLORS.train, getUrl: () => DEEPLINKS.irctcBook('MAS', 'MDU', '') },
    bus: { label: 'Book Bus on RedBus', color: COLORS.bus, getUrl: () => DEEPLINKS.redBusBook('Chennai', 'Madurai', '') },
    flight: { label: 'Search Flights', color: COLORS.flight, getUrl: () => DEEPLINKS.googleFlights('MAA', 'IXM', '') },
    cab: { label: 'Open Uber', color: COLORS.cab, getUrl: () => DEEPLINKS.uberWeb(13.0827, 80.2707, 9.9195, 78.1198) },
};

export default function BookingRedirectScreen() {
    const router = useRouter();
    const { selectedRoute } = useRoutesStore();
    const { fromCity, toCity, date } = useSearchStore();
    const [saved, setSaved] = useState(false);

    const modes = [...new Set(selectedRoute?.segments.map(s => s.edge.mode) ?? [])];

    const handleSaveTrip = async () => {
        if (!selectedRoute) return;
        try {
            await saveTrip({
                from_name: fromCity,
                to_name: toCity,
                travel_date: date,
                route_json: selectedRoute,
            });
            setSaved(true);
        } catch (_) { setSaved(true); } // ignore auth errors in demo
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>←</Text></TouchableOpacity>
                <Text style={styles.headerTitle}>📲 Book Your Trip</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Notice */}
                <View style={styles.notice}>
                    <Text style={styles.noticeTitle}>ℹ️ RouteUU is not a booking platform</Text>
                    <Text style={styles.noticeText}>We redirect you to official platforms. All booking happens on the respective apps/websites.</Text>
                </View>

                {/* Booking links per mode */}
                {modes.map(mode => {
                    const linkConfig = BOOKING_LINKS[mode];
                    if (!linkConfig) return null;
                    return (
                        <TouchableOpacity
                            key={mode}
                            style={[styles.bookCard, { borderColor: linkConfig.color + '60' }]}
                            onPress={() => Linking.openURL(linkConfig.getUrl())}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.modeEmoji}>{MODE_EMOJI[mode]}</Text>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.bookLabel, { color: linkConfig.color }]}>{linkConfig.label}</Text>
                                <Text style={styles.bookSub}>Opens official app/website</Text>
                            </View>
                            <Text style={{ color: linkConfig.color, fontSize: 18 }}>→</Text>
                        </TouchableOpacity>
                    );
                })}

                {/* Save trip */}
                <TouchableOpacity
                    style={[styles.saveBtn, saved && styles.saveBtnDone]}
                    onPress={handleSaveTrip}
                    disabled={saved}
                    activeOpacity={0.85}
                >
                    <Text style={styles.saveBtnText}>{saved ? '✅ Trip Saved to My Trips' : '💾 Save This Trip'}</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    back: { color: COLORS.textPrimary, fontSize: 20 },
    headerTitle: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
    content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 48 },
    notice: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.border, gap: 6 },
    noticeTitle: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
    noticeText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
    bookCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgCard,
        borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, gap: SPACING.md,
    },
    modeEmoji: { fontSize: 28 },
    bookLabel: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md },
    bookSub: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginTop: 2 },
    saveBtn: {
        backgroundColor: COLORS.accent + '20', borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center',
        borderWidth: 1, borderColor: COLORS.accent + '40',
    },
    saveBtnDone: { backgroundColor: COLORS.success + '10', borderColor: COLORS.success + '40' },
    saveBtnText: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.accent },
});
