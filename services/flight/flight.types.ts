// Flight API Types — AviationStack

export interface Flight {
    flightNumber: string;
    airline: string;
    airlineCode: string;
    departureAirport: string;
    departureIata: string;
    departureTime: string;       // ISO string
    departureTerminal?: string;
    arrivalAirport: string;
    arrivalIata: string;
    arrivalTime: string;         // ISO string
    arrivalTerminal?: string;
    durationMinutes: number;
    status: 'scheduled' | 'active' | 'landed' | 'cancelled' | 'diverted' | 'unknown';
    delayMinutes?: number;
    estimatedPrice?: { min: number; max: number }; // INR estimate
}

export interface FlightServiceResponse {
    success: boolean;
    data: Flight[];
    error?: string;
}
