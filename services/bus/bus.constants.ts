// Bus API Constants — GTFS feed URLs
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra;

export const BUS_API_CONFIG = {
    gtfsFeedUrl: extra?.gtfsFeedUrl ?? '',
} as const;

// Known Tamil Nadu bus operators
export const TN_BUS_OPERATORS = {
    MTC: { name: 'Metropolitan Transport Corporation', city: 'Chennai' },
    SETC: { name: 'State Express Transport Corporation', intercity: true },
    TNSTC: { name: 'Tamil Nadu State Transport Corporation', intercity: true },
} as const;

// Approximate per-km fares in INR (TNSTC/SETC — static reference)
export const BUS_FARE_PER_KM = {
    ORDINARY: 0.65,
    EXPRESS: 0.90,
    SUPER_DELUXE: 1.50,
    AC: 2.20,
} as const;
