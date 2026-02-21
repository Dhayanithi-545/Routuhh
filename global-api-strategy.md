Building a truly **global, real-time, multi-modal router** (handling buses, trains, flights, *and* live traffic) is one of the hardest problems in software. Companies like Google Maps and Rome2Rio spend hundreds of millions to aggregate this data.

There is **no single magical free API** that gives all of this worldwide. Data is highly fragmented. However, we can build a powerful system by combining the best available APIs that offer generous free tiers.

Here is the realistic architecture to get global data:

### 1. Flights (Global & highly standardized)
Flight data is the easiest to get globally because airlines use global distribution systems (GDS).
* **API to use:** **Tequila by Kiwi.com** (or Amadeus for Startups).
* **Why:** Tequila offers a completely free search API that gives real-time flight routes, durations, and actual ticket prices globally.

### 2. Live Traffic & Fastest Routes (Global)
To get live traffic data, you need telemetry from millions of smartphones. Only a few companies have this (Google, Apple, Mapbox, TomTom).
* **API to use:** **Google Maps Routes API** or **Mapbox Directions API**.
* **Why:** Mapbox gives 100,000 free requests/month. Google gives $200 free credit/month. Both can analyze live traffic and instantly return the mathematically "fastest" route between any two GPS coordinates on Earth.

### 3. Trains & Local Buses (Highly Fragmented)
This is the hardest part. India uses IRCTC, Europe uses Eurail, the US uses Amtrak. Local city buses use thousands of individual local datasets called **GTFS** (General Transit Feed Specification).
* **API to use for Routing:** **Google Maps Transit API**. It automatically aggregates thousands of global GTFS feeds (trains, metros, local buses) and returns step-by-step directions.
* **API for Raw Data:** **Transitland** or **Mobility Database**. They provide a free API to query over 2,500 local transit networks worldwide.

### 4. Intercity Long-Distance Buses (Non-standardized)
Buses like Greyhound (US), FlixBus (Europe), or RedBus (India) are private companies. They do not share data openly.
* **Workaround:** We have to rely on aggregator APIs like **Rome2Rio** (expensive) or use web-scraping APIs via RapidAPI to get specific intercity bus prices.

---

### How our Engine will work:

Right now, our app uses a custom routing engine (`engine/dijkstra.ts`). To go global, we have to change the architecture:

1. **User searches: Paris → Berlin** (App detects exact GPS coordinates).
2. **Flight Check:** App calls Kiwi.com API (Free) → finds cheapest flight.
3. **Transit Check:** App calls Google/Mapbox API (Free tier) → finds train/bus routes and live traffic delays.
4. **Cab Check:** App calls Uber API (Free) to get estimate to/from airports/stations.
5. **Our Aggregator** takes all this data, calculates the total *duration* and *cost*, and displays it to the user.

If you are ready to swap to a global architecture, I recommend we start by integrating **Mapbox (for live traffic routing)** and **Tequila by Kiwi (for global flights)**, as they have excellent free tiers. Shall we proceed with this new API strategy?
