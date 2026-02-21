import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, SPACING, RADIUS } from '../../../constants/theme';
import { getUserTrips, deleteTrip, SavedTrip } from '../../../services/supabase/trips.service';
import { getCountdown } from '../../../utils/time';

export default function TripsScreen() {
    const router = useRouter();
    const [trips, setTrips] = useState<SavedTrip[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadTrips(); }, []);

    const loadTrips = async () => {
        setLoading(true);
        const { data } = await getUserTrips();
        setTrips((data ?? []) as SavedTrip[]);
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        await deleteTrip(id);
        setTrips(t => t.filter(x => x.id !== id));
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Text style={styles.header}>🎫 My Trips</Text>

            {trips.length === 0 && !loading ? (
                <View style={styles.empty}>
                    <Text style={{ fontSize: 48 }}>🗺️</Text>
                    <Text style={styles.emptyTitle}>No saved trips yet</Text>
                    <Text style={styles.emptyText}>Plan a journey and save it here.</Text>
                    <TouchableOpacity style={styles.planBtn} onPress={() => router.push('/search')} activeOpacity={0.85}>
                        <Text style={styles.planBtnText}>Plan a Journey →</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={trips}
                    keyExtractor={(item, i) => item.id ?? String(i)}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <View>
                                    <Text style={styles.route}>{item.from_name} → {item.to_name}</Text>
                                    <Text style={styles.date}>{item.travel_date}</Text>
                                </View>
                                <Text style={styles.countdown}>{getCountdown(`${item.travel_date}T08:00:00`)}</Text>
                            </View>
                            <View style={styles.cardFooter}>
                                <TouchableOpacity onPress={() => handleDelete(item.id!)} style={styles.deleteBtn}>
                                    <Text style={styles.deleteBtnText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgDark },
    header: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.xl, color: COLORS.textPrimary, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md, paddingHorizontal: SPACING.xl },
    emptyTitle: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
    emptyText: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center' },
    planBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderRadius: RADIUS.lg, marginTop: SPACING.sm },
    planBtnText: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.md, color: '#fff' },
    list: { padding: SPACING.lg, gap: SPACING.md },
    card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    route: { fontFamily: FONTS.semiBold, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
    date: { fontFamily: FONTS.regular, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
    countdown: { fontFamily: FONTS.bold, fontSize: FONTS.sizes.md, color: COLORS.accent },
    cardFooter: { flexDirection: 'row', justifyContent: 'flex-end' },
    deleteBtn: { paddingHorizontal: SPACING.md, paddingVertical: 6 },
    deleteBtnText: { fontFamily: FONTS.medium, fontSize: FONTS.sizes.sm, color: COLORS.error },
});
