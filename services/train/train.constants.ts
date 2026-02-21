// Train API Constants — Station codes and endpoint config
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra;

export const TRAIN_API_CONFIG = {
    baseUrl: 'https://indian-railway-irctc.p.rapidapi.com',
    host: extra?.indianRailApiHost ?? 'indian-railway-irctc.p.rapidapi.com',
    key: extra?.rapidApiKey ?? '',
} as const;

// Common Tamil Nadu station codes used for default queries
export const TN_STATION_CODES = {
    CHENNAI_CENTRAL: 'MAS',
    CHENNAI_EGMORE: 'MS',
    MADURAI: 'MDU',
    COIMBATORE: 'CBE',
    TRICHY: 'TPJ',
    SALEM: 'SA',
    TIRUNELVELI: 'TEN',
    ERODE: 'ED',
} as const;
