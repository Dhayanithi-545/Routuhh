// Routuh Design System — Professional Light Theme

export const COLORS = {
    // ── Brand ──────────────────────────────────────────────────────
    primary: '#2563EB',        // Bright blue — primary action
    primaryDark: '#1D4ED8',    // Pressed/active
    primaryLight: '#EFF6FF',   // Light blue tint for backgrounds
    accent: '#10B981',         // Emerald green — success, live

    // ── Backgrounds ────────────────────────────────────────────────
    bgDark: '#FFFFFF',         // Main screen background
    bgCard: '#FFFFFF',         // Card background
    bgSurface: '#F8FAFC',      // Slight grey surface
    bgInput: '#F1F5F9',        // Input fields
    bgMuted: '#F8FAFC',        // Muted section bg

    // ── Text ───────────────────────────────────────────────────────
    textPrimary: '#0F172A',    // Main text — slate 900
    textSecondary: '#475569',  // Subtext — slate 600
    textMuted: '#94A3B8',      // Placeholder — slate 400

    // ── Transport Mode Colors ──────────────────────────────────────
    bus: '#F97316',            // Bus — orange
    train: '#2563EB',          // Train — blue
    flight: '#0EA5E9',         // Flight — sky
    cab: '#EAB308',            // Cab — yellow
    metro: '#7C3AED',          // Metro — purple

    // ── Risk Badge ─────────────────────────────────────────────────
    riskLow: '#10B981',        // 🟢 Safe (> 30 min buffer)
    riskMedium: '#F59E0B',     // 🟡 Moderate (15–30 min)
    riskHigh: '#EF4444',       // 🔴 High (< 15 min)

    // ── UI States ──────────────────────────────────────────────────
    border: '#E2E8F0',
    divider: '#F1F5F9',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',

    // ── Map polyline colors ────────────────────────────────────────
    mapPolylineBus: '#F97316',
    mapPolylineTrain: '#2563EB',
    mapPolylineFlight: '#0EA5E9',
    mapPolylineCab: '#EAB308',
};

export const FONTS = {
    regular: 'System',
    medium: 'System',
    semiBold: 'System',
    bold: 'System',
    sizes: {
        xs: 11,
        sm: 13,
        md: 15,
        lg: 17,
        xl: 20,
        xxl: 24,
        display: 30,
        hero: 36,
    },
};

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const RADIUS = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
};

export const SHADOWS = {
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    float: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
    },
};

export const TRANSPORT_MODE_META = {
    bus: { color: COLORS.bus, icon: 'bus', label: 'Bus' },
    train: { color: COLORS.train, icon: 'train', label: 'Train' },
    flight: { color: COLORS.flight, icon: 'airplane', label: 'Flight' },
    cab: { color: COLORS.cab, icon: 'car', label: 'Cab' },
    metro: { color: COLORS.metro, icon: 'subway', label: 'Metro' },
} as const;

export type TransportMode = keyof typeof TRANSPORT_MODE_META;
