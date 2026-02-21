import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Routuh',
  slug: 'routuh',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0A0F1E',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.routeuu.app',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0A0F1E',
    },
    package: 'com.routeuu.app',
  },
  web: {
    favicon: './assets/favicon.png',
  },
  scheme: 'routeuu',
  plugins: [
    'expo-router',
    'expo-location',
  ],
  extra: {
    // ── Supabase ──────────────────────────────────────────────────
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,

    // ── Indian Rail API ───────────────────────────────────────────
    rapidApiKey: process.env.RAPIDAPI_KEY,
    indianRailApiHost: process.env.INDIAN_RAIL_API_HOST,

    // ── AviationStack ─────────────────────────────────────────────
    aviationstackKey: process.env.AVIATIONSTACK_KEY,
    aviationstackBaseUrl: process.env.AVIATIONSTACK_BASE_URL,

    // ── Uber ──────────────────────────────────────────────────────
    uberServerToken: process.env.UBER_SERVER_TOKEN,
    uberClientId: process.env.UBER_CLIENT_ID,
    uberBaseUrl: process.env.UBER_BASE_URL,

    // ── GTFS Bus ──────────────────────────────────────────────────
    gtfsFeedUrl: process.env.GTFS_FEED_URL,
  },
});
