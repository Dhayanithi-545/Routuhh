// Cab Service — Uber Price Estimate API
// Token loaded from expo-constants → app.config.ts → .env

import axios from 'axios';
import { CAB_API_CONFIG } from './cab.constants';
import { CabPriceEstimate, CabTimeEstimate, CabServiceResponse } from './cab.types';
import { formatINRRange } from '../../utils/currency';

/**
 * Get Uber price and time estimates between two coordinates.
 * @param startLat - Pickup latitude
 * @param startLng - Pickup longitude
 * @param endLat   - Drop latitude
 * @param endLng   - Drop longitude
 */
export const getCabEstimates = async (
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number
): Promise<CabServiceResponse> => {
    try {
        const [priceResponse, timeResponse] = await Promise.all([
            axios.get(`${CAB_API_CONFIG.baseUrl}/estimates/price`, {
                headers: { Authorization: `Token ${CAB_API_CONFIG.serverToken}` },
                params: {
                    start_latitude: startLat,
                    start_longitude: startLng,
                    end_latitude: endLat,
                    end_longitude: endLng,
                },
            }),
            axios.get(`${CAB_API_CONFIG.baseUrl}/estimates/time`, {
                headers: { Authorization: `Token ${CAB_API_CONFIG.serverToken}` },
                params: {
                    start_latitude: startLat,
                    start_longitude: startLng,
                },
            }),
        ]);

        const priceEstimates: CabPriceEstimate[] = (priceResponse.data?.prices ?? []).map(
            (p: any) => ({
                productId: p.product_id,
                displayName: p.display_name,
                estimateMin: p.low_estimate ?? 0,
                estimateMax: p.high_estimate ?? 0,
                estimateDisplay: formatINRRange(p.low_estimate ?? 0, p.high_estimate ?? 0),
                durationSeconds: p.duration ?? 0,
                distanceMeters: (p.distance ?? 0) * 1000,
                currencyCode: p.currency_code ?? 'INR',
            })
        );

        const timeEstimates: CabTimeEstimate[] = (timeResponse.data?.times ?? []).map(
            (t: any) => ({
                productId: t.product_id,
                displayName: t.display_name,
                etaSeconds: t.estimate ?? 0,
            })
        );

        return { success: true, priceEstimates, timeEstimates };
    } catch (error: any) {
        console.error('[CabService] getCabEstimates error:', error?.message);
        return { success: false, priceEstimates: [], timeEstimates: [], error: error?.message };
    }
};
