import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useRoutesStore } from '../../store/routes.store';
import { getCabEstimates } from '../../services/cab/cab.service';
import { CabPriceEstimate } from '../../services/cab/cab.types';
import { DEEPLINKS } from '../../constants/deeplinks';

const PRODUCT_EMOJIS: Record<string, string> = { 'UberGo': '🚗', 'Uber Auto': '🛺', 'UberMoto': '🏍️', 'Uber Premier': '🏎️' };

export default function CabOptionsScreen() {
    const router = useRouter();
    const { selectedRoute } = useRoutesStore();
    const [estimates, setEstimates] = useState<CabPriceEstimate[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEstimates();
    }, []);

    const fetchEstimates = async () => {
        setLoading(true);
        try {
            const result = await getCabEstimates(13.0827, 80.2707, 9.9195, 78.1198); // Default: Chennai → Madurai
            setEstimates(result.priceEstimates);
        } catch (_) { }
        setLoading(false);
    };

    const handleOpenUber = () => {
        const url = DEEPLINKS.uberWeb(13.0827, 80.2707, 9.9195, 78.1198);
        Linking.openURL(url);
    };

    const handleOpenOla = () => {
        const url = DEEPLINKS.olaDeepLink(13.0827, 80.2707, 9.9195, 78.1198);
        Linking.openURL(url).catch(() => Linking.openURL('https://www.olacabs.com'));
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>←</Text></TouchableOpacity>
                <Text style={styles.headerTitle}>🚗 Cab Options</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator color={COLORS.cab} />
                        <Text style={styles.loadingText}>Getting cab estimates...</Text>
                    </View>
                ) : estimates.length > 0 ? (
                    estimates.map(est => (
                        <TouchableOpacity
                            key={est.productId}
                            style={styles.card}
                            onPress={handleOpenUber}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cabEmoji}>{PRODUCT_EMOJIS[est.displayName] ?? '🚗'}</Text>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.cabName}>{est.displayName}</Text>
                                <Text style={styles.cabDuration}>{Math.round(est.durationSeconds / 60)} min ride</Text>
                            </View>
                            <Text style={styles.cabPrice}>{est.estimateDisplay}</Text>
                        </TouchableOpacity>
                    ))
                ) : (
                    <View>
                        {/* Static fallback when Uber API not configured */}
                        {[
                            { name: 'UberGo', emoji: '🚗', price: '₹300–₹450', dur: '~40 min' },
                            { name: 'Uber Auto', emoji: '🛺', price: '₹180–₹250', dur: '~45 min' },
                            { name: 'Uber Premier', emoji: '🏎️', price: '₹500–₹700', dur: '~38 min' },
                        ].map(opt => (
                            <TouchableOpacity key={opt.name} style={styles.card} onPress={handleOpenUber} activeOpacity={0.8}>
                                <Text style={styles.cabEmoji}>{opt.emoji}</Text>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.cabName}>{opt.name}</Text>
                                    <Text style={styles.cabDuration}>{opt.dur}</Text>
                                </View>
                                <Text style={styles.cabPrice}>{opt.price}</Text>
                            </TouchableOpacity>
                        ))}
                        <Text style={styles.note}>Prices are estimates. Connect Uber API for live pricing.</Text>
                    </View>
                )}

                {/* Ola option */}
                <View style={styles.altCard}>
                    <Text style={styles.altTitle}>Also available on</Text>
                    <TouchableOpacity style={styles.olaBtn} onPress={handleOpenOla} activeOpacity={0.85}>
                        <Text style={styles.olaBtnText}>🟡 Open Ola</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <TouchableOpacity style={styles.bookBtn} onPress={handleOpenUber} activeOpacity={0.85}>
                <Text style={styles.bookBtnText}>Open Uber App →</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    back: { color: COLORS.textPrimary, fontSize: 20 },
    headerTitle: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
    content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 100 },
    center: { alignItems: 'center', gap: SPACING.md, paddingTop: 48 },
    loadingText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    card: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgCard,
        borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.md,
    },
    cabEmoji: { fontSize: 28 },
    cabName: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
    cabDuration: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
    cabPrice: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.lg, color: COLORS.cab },
    note: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.xs, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm },
    altCard: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
    altTitle: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
    olaBtn: { backgroundColor: '#FFD60A' + '20', borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: '#FFD60A' + '40' },
    olaBtnText: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.md, color: '#FFD60A' },
    bookBtn: {
        position: 'absolute', bottom: 32, left: SPACING.lg, right: SPACING.lg,
        backgroundColor: COLORS.cab, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center',
        shadowColor: COLORS.cab, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, elevation: 8,
    },
    bookBtnText: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.md, color: '#000' },
});
