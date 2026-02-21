// Deep links to official booking platforms
// RouteUU is NOT a booking platform — we redirect users to these URLs

export const DEEPLINKS = {
    // ── Train Booking ───────────────────────────────────────────────
    irctcBook: (from: string, to: string, date: string) =>
        `https://www.irctc.co.in/nget/train-search?from=${from}&to=${to}&journey_dt=${date}`,

    irctcPnr: (pnr: string) =>
        `https://www.irctc.co.in/nget/pnr-enquiry?pnr=${pnr}`,

    // ── Bus Booking ─────────────────────────────────────────────────
    redBusBook: (from: string, to: string, date: string) =>
        `https://www.redbus.in/bus-tickets/${from.toLowerCase()}-to-${to.toLowerCase()}?fromCityName=${from}&toCityName=${to}&doj=${date}`,

    // ── Flight Booking ───────────────────────────────────────────────
    makeMyTripFlight: (from: string, to: string, date: string) =>
        `https://www.makemytrip.com/flights/international-flights/${from.toLowerCase()}-to-${to.toLowerCase()}.html`,

    googleFlights: (from: string, to: string, date: string) =>
        `https://www.google.com/flights?hl=en#flt=${from}.${to}.${date}`,

    // ── Cab Booking ─────────────────────────────────────────────────
    uberDeepLink: (pickupLat: number, pickupLng: number, dropLat: number, dropLng: number) =>
        `uber://?action=setPickup&pickup[latitude]=${pickupLat}&pickup[longitude]=${pickupLng}&dropoff[latitude]=${dropLat}&dropoff[longitude]=${dropLng}`,

    uberWeb: (pickupLat: number, pickupLng: number, dropLat: number, dropLng: number) =>
        `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${pickupLat}&pickup[longitude]=${pickupLng}&dropoff[latitude]=${dropLat}&dropoff[longitude]=${dropLng}`,

    olaDeepLink: (pickupLat: number, pickupLng: number, dropLat: number, dropLng: number) =>
        `olacabs://app/launch?pickup_lat=${pickupLat}&pickup_lng=${pickupLng}&drop_lat=${dropLat}&drop_lng=${dropLng}`,

    // ── Metro ────────────────────────────────────────────────────────
    cmrlApp: () => `https://www.chennaimetrorail.org/`,
};
