// Train Service — Indian Rail API via RapidAPI
// Key loaded from expo-constants → app.config.ts → .env

import axios from 'axios';
import { TRAIN_API_CONFIG } from './train.constants';
import { TrainBetweenStations, TrainRunningStatus, TrainServiceResponse } from './train.types';

const headers = {
    'X-RapidAPI-Key': TRAIN_API_CONFIG.key,
    'X-RapidAPI-Host': TRAIN_API_CONFIG.host,
};

/**
 * Get all trains between two stations on a given date.
 * @param from - Station code (e.g. "MAS" for Chennai Central)
 * @param to   - Station code (e.g. "MDU" for Madurai)
 * @param date - Date in YYYYMMDD format
 */
export const getTrainsBetweenStations = async (
    from: string,
    to: string,
    date: string
): Promise<TrainServiceResponse> => {
    try {
        const response = await axios.get(
            `${TRAIN_API_CONFIG.baseUrl}/api/v3/trainBetweenStations`,
            {
                headers,
                params: { fromStationCode: from, toStationCode: to, dateOfJourney: date },
            }
        );

        const raw = response.data?.data ?? [];

        const trains: TrainBetweenStations[] = raw.map((t: any) => ({
            trainNumber: t.train_number ?? '',
            trainName: t.train_name ?? '',
            fromStation: t.from ?? from,
            toStation: t.to ?? to,
            departureTime: t.from_time ?? '--:--',
            arrivalTime: t.to_time ?? '--:--',
            duration: t.duration ?? '',
            durationMinutes: parseDurationToMinutes(t.duration ?? ''),
            classes: t.class_type ?? [],
            daysOfWeek: t.run_days ?? [],
            runsOn: (t.run_days ?? []).join(', '),
            distance: t.distance ?? undefined,
        }));

        return { success: true, data: trains };
    } catch (error: any) {
        console.error('[TrainService] getTrainsBetweenStations error:', error?.message);
        return { success: false, data: [], error: error?.message ?? 'Unknown error' };
    }
};

/**
 * Get live running status for a train.
 * @param trainNo - Train number (e.g. "12637")
 * @param date    - Date in YYYYMMDD format
 */
export const getTrainRunningStatus = async (
    trainNo: string,
    date: string
): Promise<TrainRunningStatus | null> => {
    try {
        const response = await axios.get(
            `${TRAIN_API_CONFIG.baseUrl}/api/v1/liveTrainStatus`,
            {
                headers,
                params: { trainNo, startingDate: date },
            }
        );

        const d = response.data?.data;
        if (!d) return null;

        return {
            trainNumber: trainNo,
            trainName: d.train_name ?? '',
            currentStation: d.current_station_name ?? '',
            delayMinutes: d.delay ?? 0,
            status: d.delay > 0 ? 'delayed' : 'on-time',
        };
    } catch (error: any) {
        console.error('[TrainService] getTrainRunningStatus error:', error?.message);
        return null;
    }
};

// ── Helper ───────────────────────────────────────────────────────────────────

const parseDurationToMinutes = (duration: string): number => {
    // Handles formats like "7:30" or "7h 30m"
    const match = duration.match(/(\d+)[h:](\d+)/);
    if (!match) return 0;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
};
