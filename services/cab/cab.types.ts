// Cab Service Types — Uber Price Estimate API

export interface CabProduct {
    productId: string;
    displayName: string;   // e.g. "UberGo", "Uber Auto"
    description: string;
    capacity: number;
}

export interface CabPriceEstimate {
    productId: string;
    displayName: string;
    estimateMin: number;   // INR
    estimateMax: number;   // INR
    estimateDisplay: string; // e.g. "₹120–₹180"
    durationSeconds: number;
    distanceMeters: number;
    currencyCode: string;
}

export interface CabTimeEstimate {
    productId: string;
    displayName: string;
    etaSeconds: number;     // Pickup ETA
}

export interface CabServiceResponse {
    success: boolean;
    priceEstimates: CabPriceEstimate[];
    timeEstimates: CabTimeEstimate[];
    error?: string;
}
