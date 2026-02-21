// Bus types for GTFS static feed data

export interface GtfsRoute {
    routeId: string;
    shortName: string;
    longName: string;
    type: number;        // 3 = Bus
    color?: string;
}

export interface GtfsStop {
    stopId: string;
    name: string;
    lat: number;
    lng: number;
}

export interface GtfsTrip {
    tripId: string;
    routeId: string;
    serviceId: string;
    headsign?: string;
    direction: 0 | 1;
}

export interface GtfsStopTime {
    tripId: string;
    stopId: string;
    arrivalTime: string;    // HH:MM:SS
    departureTime: string;  // HH:MM:SS
    stopSequence: number;
}

export interface BusConnection {
    routeId: string;
    routeName: string;
    fromStop: GtfsStop;
    toStop: GtfsStop;
    departureTime: string;
    arrivalTime: string;
    durationMinutes: number;
    operator: string;        // e.g. "MTC", "SETC", "TNSTC"
    estimatedFare?: number;  // INR
}

export interface BusServiceResponse {
    success: boolean;
    data: BusConnection[];
    error?: string;
    fallback?: boolean;      // true if no GTFS data, showing RedBus fallback
}
