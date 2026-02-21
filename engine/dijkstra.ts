// Dijkstra — Multi-modal shortest path algorithm
// Finds the K-best paths through the transport graph

import { GraphEdge, TransportGraph } from './graph';

export type OptimizeBy = 'fastest' | 'cheapest' | 'balanced';

export interface RouteSegment {
    edge: GraphEdge;
}

export interface RouteResult {
    segments: RouteSegment[];
    totalDurationMinutes: number;
    totalCostINR: number;
    transfers: number;
    minBufferMinutes: number;  // smallest gap between connections
}

interface State {
    nodeId: string;
    costSoFar: number;      // weighted cost (depends on optimizeBy)
    durationSoFar: number;
    moneySoFar: number;
    segments: RouteSegment[];
    lastMode?: string;
    lastArrivalTime?: string;
}

/**
 * Find up to `maxResults` routes from `startNodeId` to `endNodeId`.
 */
export const findRoutes = (
    graph: TransportGraph,
    startNodeId: string,
    endNodeId: string,
    optimizeBy: OptimizeBy = 'balanced',
    maxResults: number = 5
): RouteResult[] => {
    const results: RouteResult[] = [];
    const visited = new Map<string, number>();

    // Priority queue (min-heap simulation using sorted array)
    const queue: State[] = [{
        nodeId: startNodeId,
        costSoFar: 0,
        durationSoFar: 0,
        moneySoFar: 0,
        segments: [],
    }];

    while (queue.length > 0 && results.length < maxResults) {
        // Sort and pop cheapest
        queue.sort((a, b) => a.costSoFar - b.costSoFar);
        const current = queue.shift()!;

        if (current.nodeId === endNodeId) {
            results.push(summarize(current));
            continue;
        }

        const visitKey = `${current.nodeId}:${current.segments.length}`;
        if (visited.has(visitKey) && visited.get(visitKey)! <= current.costSoFar) continue;
        visited.set(visitKey, current.costSoFar);

        // Depth limit to prevent infinite loops
        if (current.segments.length >= 8) continue;

        const edges = graph.edges.get(current.nodeId) ?? [];

        for (const edge of edges) {
            const transferPenalty = current.lastMode && current.lastMode !== edge.mode ? 10 : 0;
            const connectionPenalty = current.lastArrivalTime
                ? calculateConnectionPenalty(current.lastArrivalTime, edge.departureTime)
                : 0;

            if (connectionPenalty === Infinity) continue; // Missed connection

            const edgeCost = calculateEdgeCost(edge, optimizeBy) + transferPenalty + connectionPenalty;

            queue.push({
                nodeId: edge.toNode,
                costSoFar: current.costSoFar + edgeCost,
                durationSoFar: current.durationSoFar + edge.durationMinutes,
                moneySoFar: current.moneySoFar + edge.costINR,
                segments: [...current.segments, { edge }],
                lastMode: edge.mode,
                lastArrivalTime: edge.arrivalTime,
            });
        }
    }

    return results;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const calculateEdgeCost = (edge: GraphEdge, optimizeBy: OptimizeBy): number => {
    switch (optimizeBy) {
        case 'fastest': return edge.durationMinutes;
        case 'cheapest': return edge.costINR;
        case 'balanced': return edge.durationMinutes * 0.6 + edge.costINR * 0.4;
    }
};

const calculateConnectionPenalty = (lastArrival: string, nextDeparture: string): number => {
    const arrTime = parseTimeToMinutes(lastArrival);
    const depTime = parseTimeToMinutes(nextDeparture);
    let gap = depTime - arrTime;
    if (gap < 0) gap += 24 * 60; // overnight connection

    if (gap < 10) return Infinity;   // Missed connection — discard
    if (gap < 20) return 50;          // Very tight
    if (gap < 40) return 20;          // Tight
    return 0;                          // Comfortable
};

const parseTimeToMinutes = (time: string): number => {
    const parts = time.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
};

const summarize = (state: State): RouteResult => {
    const buffers: number[] = [];
    for (let i = 0; i < state.segments.length - 1; i++) {
        const arr = state.segments[i].edge.arrivalTime;
        const dep = state.segments[i + 1].edge.departureTime;
        const arrM = parseTimeToMinutes(arr);
        const depM = parseTimeToMinutes(dep);
        let gap = depM - arrM;
        if (gap < 0) gap += 24 * 60;
        buffers.push(gap);
    }

    const modes = state.segments.map(s => s.edge.mode);
    const uniqueModes = [...new Set(modes)];
    const transfers = uniqueModes.length - 1;

    return {
        segments: state.segments,
        totalDurationMinutes: state.durationSoFar,
        totalCostINR: state.moneySoFar,
        transfers,
        minBufferMinutes: buffers.length > 0 ? Math.min(...buffers) : 999,
    };
};
