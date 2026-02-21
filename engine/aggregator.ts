// Aggregator — Merges all API data into graph → runs Dijkstra → returns ranked routes
// This is the main entry point for the routing engine

import { getTrainsBetweenStations } from '../services/train/train.service';
import { getFlights } from '../services/flight/flight.service';
import { getCabEstimates } from '../services/cab/cab.service';
import { getBusConnections } from '../services/bus/bus.service';
import { buildGraph, GraphEdge, GraphNode, addNode } from './graph';
import { findRoutes, OptimizeBy } from './dijkstra';
import { scoreAndRankRoutes, ScoredRoute } from './scorer';
import { TN_STATIONS, TN_AIRPORTS } from '../constants/stations';

export interface SearchParams {
    fromCity: string;
    toCity: string;
    date: string;         // YYYY-MM-DD
    optimizeBy: OptimizeBy;
}

/**
 * Main aggregator — calls all APIs in parallel, builds graph, finds routes.
 * Returns ranked ScoredRoute array.
 */
export const aggregateRoutes = async (params: SearchParams): Promise<ScoredRoute[]> => {
    const { fromCity, toCity, date, optimizeBy } = params;

    // Find station/airport codes for the cities
    const fromStationCode = findStationCode(fromCity);
    const toStationCode = findStationCode(toCity);
    const fromAirportCode = findAirportCode(fromCity);
    const toAirportCode = findAirportCode(toCity);

    // ── Fetch all data in parallel ─────────────────────────────────────────────
    const [trainResult, flightResult, busResult] = await Promise.allSettled([
        fromStationCode && toStationCode
            ? getTrainsBetweenStations(fromStationCode, toStationCode, date.replace(/-/g, ''))
            : Promise.resolve({ success: false, data: [] }),

        fromAirportCode && toAirportCode
            ? getFlights(fromAirportCode, toAirportCode, date)
            : Promise.resolve({ success: false, data: [] }),

        getBusConnections(fromCity, toCity, date),
    ]);

    // ── Build graph edges ───────────────────────────────────────────────────────
    const edges: GraphEdge[] = [];
    const startNodeId = `city:${fromCity}`;
    const endNodeId = `city:${toCity}`;

    // Train edges
    if (trainResult.status === 'fulfilled' && trainResult.value.success) {
        for (const train of trainResult.value.data) {
            edges.push({
                id: `train:${train.trainNumber}`,
                fromNode: startNodeId,
                toNode: endNodeId,
                mode: 'train',
                departureTime: train.departureTime,
                arrivalTime: train.arrivalTime,
                durationMinutes: train.durationMinutes,
                costINR: estimateTrainCost(train.classes),
                operator: 'Indian Railways',
                trainNumber: train.trainNumber,
                metadata: train,
            });
        }
    }

    // Flight edges
    if (flightResult.status === 'fulfilled' && flightResult.value.success) {
        for (const flight of flightResult.value.data) {
            const price = flight.estimatedPrice;
            edges.push({
                id: `flight:${flight.flightNumber}`,
                fromNode: `airport:${fromAirportCode}`,
                toNode: `airport:${toAirportCode}`,
                mode: 'flight',
                departureTime: flight.departureTime,
                arrivalTime: flight.arrivalTime,
                durationMinutes: flight.durationMinutes,
                costINR: price ? (price.min + price.max) / 2 : 3500,
                flightNumber: flight.flightNumber,
                metadata: flight,
            });
        }
    }

    // Bus edges
    if (busResult.status === 'fulfilled' && busResult.value.success) {
        for (const bus of busResult.value.data) {
            edges.push({
                id: `bus:${bus.routeId}:${bus.departureTime}`,
                fromNode: startNodeId,
                toNode: endNodeId,
                mode: 'bus',
                departureTime: bus.departureTime,
                arrivalTime: bus.arrivalTime,
                durationMinutes: bus.durationMinutes,
                costINR: bus.estimatedFare ?? 150,
                operator: bus.operator,
                metadata: bus,
            });
        }
    }

    if (edges.length === 0) return [];

    // ── Build graph and run Dijkstra ────────────────────────────────────────────
    const graph = buildGraph(edges);
    const startNode: GraphNode = { id: startNodeId, name: fromCity, city: fromCity, lat: 0, lng: 0, type: 'cab_point' };
    const endNode: GraphNode = { id: endNodeId, name: toCity, city: toCity, lat: 0, lng: 0, type: 'cab_point' };
    addNode(graph, startNode);
    addNode(graph, endNode);

    const routes = findRoutes(graph, startNodeId, endNodeId, optimizeBy, 5);

    // ── Score and rank ──────────────────────────────────────────────────────────
    return scoreAndRankRoutes(routes, optimizeBy);
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const findStationCode = (city: string): string | null => {
    const upper = city.toUpperCase();
    const entry = Object.values(TN_STATIONS).find(
        s => s.name.toUpperCase().includes(upper) || upper.includes(s.code)
    );
    return entry?.code ?? null;
};

const findAirportCode = (city: string): string | null => {
    const upper = city.toUpperCase();
    const entry = Object.values(TN_AIRPORTS).find(
        a => a.name.toUpperCase().includes(upper) || upper.includes(a.iata)
    );
    return entry?.iata ?? null;
};

const estimateTrainCost = (classes: string[]): number => {
    if (classes.includes('AC')) return 800;
    if (classes.includes('2A')) return 1200;
    if (classes.includes('3A')) return 700;
    if (classes.includes('SL')) return 300;
    return 200; // Unreserved
};
