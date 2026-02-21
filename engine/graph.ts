// Graph Engine — builds multi-modal transport graph
// Nodes = transport stops/stations, Edges = travel segments

import { TransportMode } from '../constants/theme';

export interface GraphNode {
    id: string;           // Unique identifier (e.g. "station:MAS", "airport:MAA")
    name: string;
    city: string;
    lat: number;
    lng: number;
    type: 'station' | 'airport' | 'bus_stop' | 'cab_point';
}

export interface GraphEdge {
    id: string;
    fromNode: string;     // GraphNode.id
    toNode: string;       // GraphNode.id
    mode: TransportMode;
    departureTime: string; // ISO or HH:MM
    arrivalTime: string;
    durationMinutes: number;
    costINR: number;
    operator?: string;
    trainNumber?: string;
    flightNumber?: string;
    metadata?: Record<string, unknown>; // Raw API data for detail screens
}

export interface TransportGraph {
    nodes: Map<string, GraphNode>;
    edges: Map<string, GraphEdge[]>; // fromNode.id → edges
}

export const buildGraph = (edges: GraphEdge[]): TransportGraph => {
    const nodes = new Map<string, GraphNode>();
    const adjList = new Map<string, GraphEdge[]>();

    for (const edge of edges) {
        // Initialize adjacency list entries
        if (!adjList.has(edge.fromNode)) adjList.set(edge.fromNode, []);
        adjList.get(edge.fromNode)!.push(edge);
    }

    return { nodes, edges: adjList };
};

export const addNode = (graph: TransportGraph, node: GraphNode): void => {
    graph.nodes.set(node.id, node);
};
