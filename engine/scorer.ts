// Scorer — ranks RouteResult by user preference
// Called after Dijkstra returns candidate routes

import { RouteResult } from './dijkstra';
import { OptimizeBy } from './dijkstra';
import { calculateRisk, RiskLevel } from '../utils/time';

export interface ScoredRoute extends RouteResult {
    score: number;
    rank: number;
    riskLevel: RiskLevel;
}

/**
 * Score and rank an array of route results.
 * Lower score = better route.
 */
export const scoreAndRankRoutes = (
    routes: RouteResult[],
    optimizeBy: OptimizeBy
): ScoredRoute[] => {
    if (routes.length === 0) return [];

    // Normalize values across routes for fair comparison
    const maxDuration = Math.max(...routes.map(r => r.totalDurationMinutes));
    const maxCost = Math.max(...routes.map(r => r.totalCostINR));
    const maxTransfers = Math.max(...routes.map(r => r.transfers));

    const scored: ScoredRoute[] = routes.map(route => {
        const normDuration = maxDuration > 0 ? route.totalDurationMinutes / maxDuration : 0;
        const normCost = maxCost > 0 ? route.totalCostINR / maxCost : 0;
        const normTransfers = maxTransfers > 0 ? route.transfers / maxTransfers : 0;
        const riskPenalty = getRiskPenalty(route.minBufferMinutes);

        let score: number;
        switch (optimizeBy) {
            case 'fastest':
                score = normDuration * 0.7 + normCost * 0.1 + normTransfers * 0.1 + riskPenalty * 0.1;
                break;
            case 'cheapest':
                score = normCost * 0.7 + normDuration * 0.1 + normTransfers * 0.1 + riskPenalty * 0.1;
                break;
            case 'balanced':
            default:
                score = normDuration * 0.35 + normCost * 0.35 + normTransfers * 0.15 + riskPenalty * 0.15;
        }

        return {
            ...route,
            score,
            rank: 0,
            riskLevel: calculateRisk(route.minBufferMinutes),
        };
    });

    // Sort ascending (lower score = better)
    scored.sort((a, b) => a.score - b.score);

    // Assign ranks
    scored.forEach((r, i) => { r.rank = i + 1; });

    return scored;
};

// ── Helper ───────────────────────────────────────────────────────────────────

const getRiskPenalty = (minBuffer: number): number => {
    if (minBuffer >= 30) return 0;
    if (minBuffer >= 15) return 0.3;
    return 0.8;
};
