// Cab API Constants — Uber endpoints and product IDs
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra;

export const CAB_API_CONFIG = {
    baseUrl: extra?.uberBaseUrl ?? 'https://api.uber.com/v1.2',
    serverToken: extra?.uberServerToken ?? '',
    clientId: extra?.uberClientId ?? '',
} as const;

// Uber product IDs for India (Chennai / Tamil Nadu)
export const UBER_PRODUCT_IDS = {
    UBER_GO: 'ubergo',
    UBER_AUTO: 'auto',
    UBER_MOTO: 'ubermoto',
    UBER_PRIME: 'uberpremier',
} as const;
