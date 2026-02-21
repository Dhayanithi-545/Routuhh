// Bus Service — GTFS Static Feed Parser
// GTFS feed URL loaded from expo-constants → app.config.ts → .env
// Falls back to RedBus deep link if no GTFS data available

import { BUS_API_CONFIG, BUS_FARE_PER_KM } from './bus.constants';
import { BusConnection, BusServiceResponse, GtfsStop } from './bus.types';

/**
 * Get bus connections between two stops from GTFS static feed.
 * Falls back gracefully if feed is unavailable.
 * @param fromCity - City name (e.g. "Chennai")
 * @param toCity   - City name (e.g. "Madurai")
 * @param date     - Date in YYYY-MM-DD format
 */
export const getBusConnections = async (
    fromCity: string,
    toCity: string,
    _date: string
): Promise<BusServiceResponse> => {
    if (!BUS_API_CONFIG.gtfsFeedUrl) {
        return getStaticBusFallback(fromCity, toCity);
    }

    try {
        // In a production implementation, this would:
        // 1. Download the GTFS ZIP from BUS_API_CONFIG.gtfsFeedUrl
        // 2. Parse stops.txt, routes.txt, trips.txt, stop_times.txt
        // 3. Filter trips matching fromCity → toCity
        // For now, we return static intercity data + fallback flag
        return getStaticBusFallback(fromCity, toCity);
    } catch (error: any) {
        console.error('[BusService] getBusConnections error:', error?.message);
        return { success: false, data: [], error: error?.message, fallback: true };
    }
};

// ── Static Intercity Bus Fallback ─────────────────────────────────────────────
// Approximate SETC / TNSTC schedules for major routes
// These are reference schedules, not real-time data

const STATIC_ROUTES: Record<string, BusConnection[]> = {
    'Chennai-Madurai': [
        makeBus('Chennai Cmbt', 'Madurai Bus Stand', '22:00', '05:30', 450, 'SETC', 'SUPER_DELUXE', 'Chennai ↔ Madurai Express'),
        makeBus('Chennai Cmbt', 'Madurai Bus Stand', '19:00', '04:00', 450, 'SETC', 'AC', 'Chennai ↔ Madurai AC'),
        makeBus('Koyambedu', 'Madurai', '20:00', '05:00', 450, 'TNSTC', 'EXPRESS', 'Koyambedu ↔ Madurai Express'),
    ],
    'Chennai-Coimbatore': [
        makeBus('Chennai Cmbt', 'Coimbatore', '21:00', '05:00', 491, 'SETC', 'AC', 'Coimbatore AC'),
        makeBus('Chennai Cmbt', 'Coimbatore', '19:30', '05:00', 491, 'SETC', 'SUPER_DELUXE', 'Coimbatore Super Deluxe'),
    ],
    'Chennai-Trichy': [
        makeBus('Chennai Cmbt', 'Trichy Central', '20:00', '03:00', 336, 'SETC', 'EXPRESS', 'Trichy Express'),
        makeBus('Chennai Cmbt', 'Trichy Central', '21:30', '04:30', 336, 'SETC', 'AC', 'Trichy AC'),
    ],
    'Madurai-Coimbatore': [
        makeBus('Madurai Bus Stand', 'Coimbatore', '06:00', '09:30', 208, 'TNSTC', 'EXPRESS', 'Madurai ↔ Coimbatore Express'),
    ],
};

const getStaticBusFallback = (fromCity: string, toCity: string): BusServiceResponse => {
    const key = `${fromCity}-${toCity}`;
    const reverseKey = `${toCity}-${fromCity}`;
    const data = STATIC_ROUTES[key] || STATIC_ROUTES[reverseKey] || [];
    return { success: true, data, fallback: true };
};

// ── Helper ───────────────────────────────────────────────────────────────────

function makeBus(
    fromName: string,
    toName: string,
    dep: string,
    arr: string,
    distanceKm: number,
    operator: string,
    fareType: keyof typeof BUS_FARE_PER_KM,
    routeName: string
): BusConnection {
    const fakeStop = (name: string): GtfsStop => ({ stopId: name, name, lat: 0, lng: 0 });

    const [dh, dm] = dep.split(':').map(Number);
    const [ah, am] = arr.split(':').map(Number);
    let durationMins = (ah * 60 + am) - (dh * 60 + dm);
    if (durationMins < 0) durationMins += 24 * 60; // overnight

    return {
        routeId: routeName,
        routeName,
        fromStop: fakeStop(fromName),
        toStop: fakeStop(toName),
        departureTime: dep,
        arrivalTime: arr,
        durationMinutes: durationMins,
        operator,
        estimatedFare: Math.round(distanceKm * BUS_FARE_PER_KM[fareType]),
    };
}
