// Train API Types — Indian Rail via RapidAPI

export interface TrainStation {
    code: string;
    name: string;
    state?: string;
}

export interface TrainBetweenStations {
    trainNumber: string;
    trainName: string;
    fromStation: string;
    toStation: string;
    departureTime: string;  // HH:MM
    arrivalTime: string;    // HH:MM
    duration: string;       // e.g. "7h 30m"
    durationMinutes: number;
    classes: string[];      // e.g. ["SL", "3A", "2A"]
    daysOfWeek: string[];
    runsOn: string;         // e.g. "Mon, Tue, Thu"
    distance?: number;      // km
}

export interface TrainRunningStatus {
    trainNumber: string;
    trainName: string;
    currentStation: string;
    delayMinutes: number;
    expectedArrival?: string;
    status: 'on-time' | 'delayed' | 'cancelled' | 'arrived';
}

export interface TrainServiceResponse {
    success: boolean;
    data: TrainBetweenStations[];
    error?: string;
}
