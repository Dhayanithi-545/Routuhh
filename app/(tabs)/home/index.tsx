import { useEffect, useState, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity,
    ActivityIndicator, ScrollView, Dimensions, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../../constants/theme';
import { useSearchStore } from '../../../store/search.store';

const { width } = Dimensions.get('window');

const MODE_FILTERS = [
    { mode: 'train', icon: 'train-outline', label: 'Train' },
    { mode: 'bus', icon: 'bus-outline', label: 'Bus' },
    { mode: 'flight', icon: 'airplane-outline', label: 'Flight' },
    { mode: 'cab', icon: 'car-outline', label: 'Cab' },
];

interface UserLocation {
    latitude: number;
    longitude: number;
    city?: string;
    region?: string;
}

export default function HomeScreen() {
    const router = useRouter();
    const { setFrom } = useSearchStore();
    const mapRef = useRef<MapView>(null);

    const [location, setLocation] = useState<UserLocation | null>(null);
    const [locationLoading, setLocationLoading] = useState(true);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [activeMode, setActiveMode] = useState<string | null>(null);

    useEffect(() => {
        requestLocation();
    }, []);

    const requestLocation = async () => {
        setLocationLoading(true);
        setLocationError(null);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLocationError('Location permission denied. Map functions limited.');
                setLocationLoading(false);
                return;
            }

            const coords = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const [geo] = await Location.reverseGeocodeAsync({
                latitude: coords.coords.latitude,
                longitude: coords.coords.longitude,
            });

            const city = geo?.city ?? geo?.district ?? geo?.subregion ?? 'Your Location';
            const region = geo?.region ?? '';

            const loc = {
                latitude: coords.coords.latitude,
                longitude: coords.coords.longitude,
                city,
                region,
            };
            setLocation(loc);

            if (city) setFrom(city);

            mapRef.current?.animateToRegion({
                latitude: coords.coords.latitude,
                longitude: coords.coords.longitude,
                latitudeDelta: 0.12,
                longitudeDelta: 0.12,
            }, 800);
        } catch (e: any) {
            setLocationError('Could not fetch location. Please enable GPS.');
        }
        setLocationLoading(false);
    };

    const goToSearch = () => router.push('/search');

    return (
        <View style={styles.container}>
            {/* ── Full Screen Map ─────────────────────────────────────── */}
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFillObject}
                provider={PROVIDER_DEFAULT}
                mapType="standard"
                showsUserLocation={false}
                showsMyLocationButton={false}
                showsCompass={false}
                initialRegion={{
                    latitude: location?.latitude ?? 20.5937,
                    longitude: location?.longitude ?? 78.9629,
                    latitudeDelta: 8,
                    longitudeDelta: 8,
                }}
            >
                {location && (
                    <Marker
                        coordinate={{ latitude: location.latitude, longitude: location.longitude }}
                        title={location.city ?? 'You are here'}
                        description={location.region}
                    >
                        <View style={styles.markerOuter}>
                            <View style={styles.markerInner}>
                                <View style={styles.markerCore} />
                            </View>
                        </View>
                    </Marker>
                )}
            </MapView>

            {/* ── Safe area UI overlay ─────────────────────────────────── */}
            <SafeAreaView style={styles.overlay} pointerEvents="box-none" edges={['top']}>
                {/* Header pill */}
                <View style={styles.headerCard}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.appName}>Routuh</Text>
                        {location?.city ? (
                            <View style={styles.locationRow}>
                                <Ionicons name="location" size={12} color={COLORS.textSecondary} />
                                <Text style={styles.locationText} numberOfLines={1}>
                                    {location.city}{location.region ? `, ${location.region}` : ''}
                                </Text>
                            </View>
                        ) : locationLoading ? (
                            <View style={styles.locationRow}>
                                <ActivityIndicator size="small" color={COLORS.primary} />
                                <Text style={styles.locationText}>Getting your location...</Text>
                            </View>
                        ) : (
                            <TouchableOpacity onPress={requestLocation} style={styles.locationRow}>
                                <Ionicons name="location" size={12} color={COLORS.primary} />
                                <Text style={[styles.locationText, { color: COLORS.primary }]}>
                                    {locationError ? 'Tap to enable GPS' : 'Detecting...'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    {/* My location button */}
                    <TouchableOpacity style={styles.locateBtn} onPress={requestLocation} activeOpacity={0.8}>
                        <Ionicons name="navigate-outline" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                </View>

                {/* Mode filter pills */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.modeScroll}
                    style={styles.modeScrollContainer}
                    pointerEvents="box-none"
                >
                    {MODE_FILTERS.map(m => {
                        const isActive = activeMode === m.mode;
                        return (
                            <TouchableOpacity
                                key={m.mode}
                                style={[
                                    styles.modeChip,
                                    isActive && styles.modeChipActive
                                ]}
                                onPress={() => setActiveMode(isActive ? null : m.mode)}
                                activeOpacity={0.85}
                            >
                                <Ionicons
                                    name={m.icon as any}
                                    size={16}
                                    color={isActive ? '#fff' : COLORS.textPrimary}
                                />
                                <Text style={[
                                    styles.modeLabel,
                                    { color: isActive ? '#fff' : COLORS.textPrimary }
                                ]}>
                                    {m.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </SafeAreaView>

            {/* ── Bottom search panel ──────────────────────────────────── */}
            <View style={styles.bottomPanel}>
                <Text style={styles.panelTitle}>Where to?</Text>

                {/* Search bar */}
                <TouchableOpacity style={styles.searchBar} onPress={goToSearch} activeOpacity={0.85}>
                    <View style={styles.searchIconBg}>
                        <Ionicons name="search" size={16} color={COLORS.textSecondary} />
                    </View>
                    <Text style={styles.searchPlaceholder}>
                        {location?.city ? `From ${location.city}...` : 'Enter destination...'}
                    </Text>
                    <View style={styles.searchArrow}>
                        <Ionicons name="arrow-forward" size={18} color="#fff" />
                    </View>
                </TouchableOpacity>

                {/* Quick action chips */}
                <View style={styles.quickRow}>
                    {['Airport', 'Railway Station', 'Bus Stand', 'Hospital'].map(place => (
                        <TouchableOpacity
                            key={place}
                            style={styles.quickChip}
                            onPress={goToSearch}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.quickChipText}>{place}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f4f8' },
    overlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0,
    },
    headerCard: {
        marginHorizontal: SPACING.md,
        marginTop: SPACING.sm,
        backgroundColor: '#fff',
        borderRadius: RADIUS.xl,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm + 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...SHADOWS.float,
    },
    headerLeft: { flex: 1, gap: 4 },
    appName: {
        fontSize: FONTS.sizes.xl,
        fontWeight: '800',
        color: '#000',
        letterSpacing: -0.5,
    },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    locationText: {
        fontSize: FONTS.sizes.sm,
        color: COLORS.textSecondary,
        fontWeight: '500',
        maxWidth: width * 0.5,
    },
    locateBtn: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: COLORS.bgInput,
        alignItems: 'center', justifyContent: 'center',
        marginLeft: SPACING.sm,
    },
    modeScrollContainer: { marginTop: SPACING.sm },
    modeScroll: { paddingHorizontal: SPACING.md, gap: SPACING.sm },
    modeChip: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
        backgroundColor: '#fff', borderRadius: RADIUS.full,
        borderWidth: 1, borderColor: COLORS.border,
        ...SHADOWS.card,
    },
    modeChipActive: {
        backgroundColor: COLORS.textPrimary,
        borderColor: COLORS.textPrimary,
    },
    modeLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600' },
    markerOuter: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: '#00000020',
        alignItems: 'center', justifyContent: 'center',
    },
    markerInner: {
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: '#fff',
        alignItems: 'center', justifyContent: 'center',
        ...SHADOWS.card,
    },
    markerCore: {
        width: 10, height: 10, borderRadius: 5,
        backgroundColor: '#000',
    },
    bottomPanel: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#fff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
        paddingBottom: Platform.OS === 'ios' ? 36 : 28,
        ...SHADOWS.float,
    },
    panelTitle: {
        fontSize: FONTS.sizes.lg,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: SPACING.md,
    },
    searchBar: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: COLORS.bgSurface,
        borderRadius: RADIUS.full,
        paddingVertical: SPACING.sm + 2,
        paddingHorizontal: SPACING.sm,
        borderWidth: 1, borderColor: COLORS.border,
        marginBottom: SPACING.md,
    },
    searchIconBg: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
        marginRight: SPACING.sm,
        ...SHADOWS.card,
    },
    searchPlaceholder: {
        flex: 1,
        fontSize: FONTS.sizes.md,
        color: COLORS.textMuted,
        fontWeight: '500',
    },
    searchArrow: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: '#000',
        alignItems: 'center', justifyContent: 'center',
    },
    quickRow: {
        flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm,
    },
    quickChip: {
        paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm - 2,
        backgroundColor: COLORS.bgInput,
        borderRadius: RADIUS.full,
        borderWidth: 1, borderColor: COLORS.border,
    },
    quickChipText: {
        fontSize: FONTS.sizes.xs + 1,
        color: COLORS.textPrimary,
        fontWeight: '600',
    },
});
