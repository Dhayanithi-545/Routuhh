// Tamil Nadu stations, airports, and major bus stops
// Used for autocomplete and graph node initialization

export const TN_STATIONS = {
    // ── Railway Stations ────────────────────────────────────────────
    CHENNAI_CENTRAL: { code: 'MAS', name: 'Chennai Central', lat: 13.0827, lng: 80.2707 },
    CHENNAI_EGMORE: { code: 'MS', name: 'Chennai Egmore', lat: 13.0785, lng: 80.2613 },
    MADURAI: { code: 'MDU', name: 'Madurai Junction', lat: 9.9195, lng: 78.1198 },
    COIMBATORE: { code: 'CBE', name: 'Coimbatore Junction', lat: 11.0018, lng: 76.9629 },
    TRICHY: { code: 'TPJ', name: 'Trichy Junction', lat: 10.8050, lng: 78.6856 },
    SALEM: { code: 'SA', name: 'Salem Junction', lat: 11.6643, lng: 78.1460 },
    TIRUNELVELI: { code: 'TEN', name: 'Tirunelveli Junction', lat: 8.7139, lng: 77.7567 },
    ERODE: { code: 'ED', name: 'Erode Junction', lat: 11.3410, lng: 77.7172 },
    VELLORE: { code: 'VLR', name: 'Vellore Cantonment', lat: 12.9165, lng: 79.1325 },
    KUMBAKONAM: { code: 'KMU', name: 'Kumbakonam', lat: 10.9602, lng: 79.3845 },
} as const;

export const TN_AIRPORTS = {
    // ── Airports (IATA codes) ────────────────────────────────────────
    CHENNAI: { iata: 'MAA', name: 'Chennai International Airport', lat: 12.9941, lng: 80.1709 },
    MADURAI: { iata: 'IXM', name: 'Madurai Airport', lat: 9.8348, lng: 78.0934 },
    COIMBATORE: { iata: 'CJB', name: 'Coimbatore International Airport', lat: 11.0300, lng: 77.0434 },
    TRICHY: { iata: 'TRZ', name: 'Trichy International Airport', lat: 10.7654, lng: 78.7097 },
    TIRUNELVELI: { iata: 'TRV', name: 'Tirunelveli Airport', lat: 8.7162, lng: 77.7941 },
} as const;

export const MAJOR_CITIES = [
    'Chennai',
    'Madurai',
    'Coimbatore',
    'Trichy',
    'Salem',
    'Tirunelveli',
    'Erode',
    'Vellore',
    'Tanjore',
    'Kumbakonam',
    'Ooty',
    'Kodaikanal',
    'Kanyakumari',
    'Pondicherry',
    'Nagercoil',
    'Tuticorin',
] as const;

export type MajorCity = typeof MAJOR_CITIES[number];
