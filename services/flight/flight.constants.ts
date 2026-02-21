// Flight API Constants — AviationStack config
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra;

export const FLIGHT_API_CONFIG = {
    baseUrl: extra?.aviationstackBaseUrl ?? 'http://api.aviationstack.com/v1',
    key: extra?.aviationstackKey ?? '',
} as const;

// Tamil Nadu airport IATA codes
export const TN_AIRPORT_IATA = {
    CHENNAI: 'MAA',
    MADURAI: 'IXM',
    COIMBATORE: 'CJB',
    TRICHY: 'TRZ',
    TIRUNELVELI: 'TRV',
} as const;

// Estimated flight prices (INR) per route — static fallback since AviationStack free tier has no pricing
export const ESTIMATED_FLIGHT_PRICES: Record<string, { min: number; max: number }> = {
    'MAA-IXM': { min: 1800, max: 5500 },
    'MAA-CJB': { min: 1500, max: 4800 },
    'MAA-TRZ': { min: 1600, max: 5000 },
    'IXM-MAA': { min: 1800, max: 5500 },
    'CJB-MAA': { min: 1500, max: 4800 },
    'TRZ-MAA': { min: 1600, max: 5000 },
};
