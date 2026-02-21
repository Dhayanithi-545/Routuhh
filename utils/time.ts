import { COLORS } from '../constants/theme';

// ── Duration Formatting ──────────────────────────────────────────────────────

export const formatDuration = (minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
};

export const minutesBetween = (departure: string, arrival: string): number => {
    const dep = new Date(departure);
    const arr = new Date(arrival);
    return Math.round((arr.getTime() - dep.getTime()) / 60000);
};

export const formatTime = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

export const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

// ── Risk Calculation ─────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'medium' | 'high';

export const calculateRisk = (bufferMinutes: number): RiskLevel => {
    if (bufferMinutes >= 30) return 'low';
    if (bufferMinutes >= 15) return 'medium';
    return 'high';
};

export const getRiskColor = (risk: RiskLevel): string => {
    const map: Record<RiskLevel, string> = {
        low: COLORS.riskLow,
        medium: COLORS.riskMedium,
        high: COLORS.riskHigh,
    };
    return map[risk];
};

export const getRiskLabel = (risk: RiskLevel): string => {
    const map: Record<RiskLevel, string> = {
        low: '🟢 Safe',
        medium: '🟡 Moderate Risk',
        high: '🔴 High Risk',
    };
    return map[risk];
};

// ── Countdown Timer ──────────────────────────────────────────────────────────

export const getCountdown = (departureIso: string): string => {
    const now = new Date();
    const dep = new Date(departureIso);
    const diffMs = dep.getTime() - now.getTime();

    if (diffMs <= 0) return 'Departed';

    const diffMins = Math.floor(diffMs / 60000);
    const days = Math.floor(diffMins / 1440);
    const hours = Math.floor((diffMins % 1440) / 60);
    const mins = diffMins % 60;

    if (days > 0) return `${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
};
