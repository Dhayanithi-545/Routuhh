Focusing exclusively on India actually makes this much easier and more powerful!

India has an incredibly rich layer of transport APIs. While the government doesn't provide open APIs for ticketing, there are massive aggregators (IRCTC, RedBus, MakeMyTrip) that developers have wrapped into free APIs.

Here is the exact **India-Specific Architecture** using completely free (or generous free tier) APIs to get real data, routes, live traffic, and prices:

### 1. Trains (Indian Railways 🚆)
There is no official open API for IRCTC, but there are excellent, free Unofficial Scraper APIs.
* **API:** [Indian Railways API on RapidAPI](https://rapidapi.com/hub) (We already scaffolded the code for this!)
* **What it gives us:** Live train schedules between any two stations (e.g., Chennai Egmore to Madurai Jn), PNR status, seat availability, and exact ticket fares for Sleeper, 3A, 2A, etc.

### 2. Intercity Buses (Private & State 🚌)
India runs on buses (SETC, KSRTC, SRM, KPN, Parveen). Since individual operators don't have APIs, we scrape the biggest aggregator: RedBus or AbhiBus.
* **API:** **RedBus Scraper API** (via RapidAPI)
* **What it gives us:** Every single bus running between two cities on a specific date, exact departure/arrival times, boarding points (e.g., Koyambedu, Omni Bus Stand), and live ticket prices.

### 3. Domestic Flights (IndiGo, Air India, Akasa ✈️)
AviationStack gives us live flight status, but to get actual prices and routes for booking, we need a flight aggregator API.
* **API:** **Tequila by Kiwi.com** (100% Free)
* **What it gives us:** Every domestic flight route, exact duration, and the live cheapest price for the ticket.

### 4. Local Cabs & Autos (Uber & Ola 🛺)
Ola closed their public API years ago, and Rapido doesn't have one. Uber is the only open platform.
* **API:** **Uber API** (Free)
* **What it gives us:** Real-time price estimates and ETAs for UberGo, UberAuto, and UberMoto between any two GPS coordinates in any major Indian city.

### 5. Maps, Live Traffic & Fastest Routes 🗺️
Google Maps is expensive. However, India recently got an amazing indigenous alternative which is perfect for this app.
* **API:** **Ola Maps API** (Currently offering 1 Crore API calls/month completely FREE for Indian developers).
* **What it gives us:** The exact "Fastest Route" for driving between two cities, accounting for live Indian road traffic. We can use this to calculate the exact time it takes to drive to the railway station or airport.
* *(Alternative: Mapbox API - 100,000 free requests/month).*

---

### How the Routuh App Will Put It Together

When a user searches **Chennai → Coimbatore**:
1. App asks **Ola Maps API** for the GPS coordinates of both cities.
2. App asks **IRCTC RapidAPI** for all trains (Vande Bharat, Shatabdi, Express) and their ticket prices.
3. App asks **RedBus RapidAPI** for all AC/Non-AC Sleeper buses and prices.
4. App asks **Tequila (Kiwi)** for all Indigo/AirIndia flights from MAA to CJB.
5. Our Aggregator algorithm (`engine/aggregator.ts`) ranks them:
   - **Fastest Tag:** The flight (1h 10m).
   - **Cheapest Tag:** Non-AC Train (₹200).
   - **Balanced Tag:** AC Sleeper Bus (Overnight, ₹800).

This is a highly realistic, production-ready architecture for India, and **every single API mentioned above can be used for free right now.**

Which one of these 5 would you like to actually connect first to see live data flowing into the app? (Trains or Buses are usually the most fun to see working first!)
