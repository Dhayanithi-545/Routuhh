// Flight Service — AviationStack API
// Key loaded from expo-constants → app.config.ts → .env

import axios from 'axios';
import { FLIGHT_API_CONFIG, ESTIMATED_FLIGHT_PRICES } from './flight.constants';
import { Flight, FlightServiceResponse } from './flight.types';
import { minutesBetween } from '../../utils/time';

/**
 * Get flights between two airports on a given date.
 * @param depIata - Departure IATA code (e.g. "MAA")
 * @param arrIata - Arrival IATA code (e.g. "IXM")
 * @param date    - Date in YYYY-MM-DD format
 */
export const getFlights = async (
    depIata: string,
    arrIata: string,
    date: string
): Promise<FlightServiceResponse> => {
    try {
        const response = await axios.get(`${FLIGHT_API_CONFIG.baseUrl}/flights`, {
            params: {
                access_key: FLIGHT_API_CONFIG.key,
                dep_iata: depIata,
                arr_iata: arrIata,
                flight_date: date,
                limit: 20,
            },
        });

        const raw = response.data?.data ?? [];
        const priceKey = `${depIata}-${arrIata}`;
        const estimatedPrice = ESTIMATED_FLIGHT_PRICES[priceKey];

        const flights: Flight[] = raw.map((f: any) => {
            const dep = f.departure?.scheduled ?? '';
            const arr = f.arrival?.scheduled ?? '';
            return {
                flightNumber: `${f.airline?.iata ?? '??'}-${f.flight?.number ?? '?'}`,
                airline: f.airline?.name ?? 'Unknown Airline',
                airlineCode: f.airline?.iata ?? '',
                departureAirport: f.departure?.airport ?? '',
                departureIata: f.departure?.iata ?? depIata,
                departureTime: dep,
                departureTerminal: f.departure?.terminal ?? undefined,
                arrivalAirport: f.arrival?.airport ?? '',
                arrivalIata: f.arrival?.iata ?? arrIata,
                arrivalTime: arr,
                arrivalTerminal: f.arrival?.terminal ?? undefined,
                durationMinutes: dep && arr ? minutesBetween(dep, arr) : 0,
                status: mapFlightStatus(f.flight_status),
                delayMinutes: f.departure?.delay ?? 0,
                estimatedPrice,
            };
        });

        return { success: true, data: flights };
    } catch (error: any) {
        console.error('[FlightService] getFlights error:', error?.message);
        return { success: false, data: [], error: error?.message ?? 'Unknown error' };
    }
};

// ── Helper ───────────────────────────────────────────────────────────────────

const mapFlightStatus = (raw: string): Flight['status'] => {
    const map: Record<string, Flight['status']> = {
        scheduled: 'scheduled',
        active: 'active',
        landed: 'landed',
        cancelled: 'cancelled',
        diverted: 'diverted',
    };
    return map[raw?.toLowerCase()] ?? 'unknown';
};
