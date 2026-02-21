# RouteUU — APIs Usage Reference

> All API keys are stored exclusively in `.env` and accessed via `app.config.ts` → `expo-constants`.
> **Never hardcode API keys in source files.**

---

## 1. 🚆 Indian Rail API (Train Schedules & Status)

| Field | Details |
|---|---|
| **Provider** | RapidAPI — Indian Railway IRCTC |
| **Portal** | [rapidapi.com/search/indian-rail](https://rapidapi.com/search/indian-rail) |
| **Free Tier** | ~100–500 requests/day (varies by plan) |
| **Auth** | `X-RapidAPI-Key` header |
| **Used In** | `services/train/train.service.ts` |

### `.env` Variables
```
RAPIDAPI_KEY=your-rapidapi-key
INDIAN_RAIL_API_HOST=indian-railway-irctc.p.rapidapi.com
```

### Endpoints Used
| Endpoint | Purpose |
|---|---|
| `GET /trainsBetweenStations` | List trains between two stations on a date |
| `GET /liveTrainStatus` | Real-time running status of a train |
| `GET /stationsList` | Look up station codes |

### Limitations
- Not official IRCTC — third-party aggregator
- Does not support ticket booking
- Rate-limited on free tier

---

## 2. ✈️ AviationStack (Flight Status)

| Field | Details |
|---|---|
| **Provider** | AviationStack |
| **Portal** | [aviationstack.com](https://aviationstack.com) |
| **Free Tier** | 100 requests/month |
| **Auth** | `access_key` query parameter |
| **Used In** | `services/flight/flight.service.ts` |

### `.env` Variables
```
AVIATIONSTACK_KEY=your-aviationstack-key
AVIATIONSTACK_BASE_URL=http://api.aviationstack.com/v1
```

### Endpoints Used
| Endpoint | Purpose |
|---|---|
| `GET /flights` | Search flights by departure/arrival airport and date |
| `GET /flights?flight_iata=` | Get specific flight status |

### Limitations
- Free tier is HTTP only (no HTTPS) — use for dev only
- 100 requests/month — very limited
- No ticket pricing or booking

---

## 3. 🚗 Uber API (Cab Price Estimates)

| Field | Details |
|---|---|
| **Provider** | Uber Developer Platform |
| **Portal** | [developer.uber.com](https://developer.uber.com) |
| **Free Tier** | Free for estimates |
| **Auth** | `Authorization: Token {UBER_SERVER_TOKEN}` |
| **Used In** | `services/cab/cab.service.ts` |

### `.env` Variables
```
UBER_SERVER_TOKEN=your-uber-server-token
UBER_CLIENT_ID=your-uber-client-id
UBER_BASE_URL=https://api.uber.com/v1.2
```

### Endpoints Used
| Endpoint | Purpose |
|---|---|
| `GET /estimates/price` | Price range between two coordinates |
| `GET /estimates/time` | Pickup ETA |
| `GET /products` | Available ride types (UberGo, Auto, etc.) |

### Limitations
- Requires app registration and review for production
- Returns price *estimates*, not exact fares
- Coordinates-based (requires lat/lng of stops)

---

## 4. 🚌 GTFS Bus Data (Tamil Nadu Buses)

| Field | Details |
|---|---|
| **Provider** | Open GTFS static feeds (Tamil Nadu MTC / SETC if available) |
| **Portal** | [transitfeeds.com](https://transitfeeds.com) / [mobilitydatabase.org](https://mobilitydatabase.org) |
| **Free Tier** | Fully free (open data) |
| **Auth** | None (static ZIP files) |
| **Used In** | `services/bus/bus.service.ts` |

### `.env` Variables
```
GTFS_FEED_URL=https://your-gtfs-feed-url.zip
```

### Data Used
| File | Purpose |
|---|---|
| `routes.txt` | Bus route names and IDs |
| `stops.txt` | Bus stop names and coordinates |
| `trips.txt` | Individual trip records |
| `stop_times.txt` | Departure/arrival per stop per trip |
| `calendar.txt` | Service days (weekdays/weekends) |

### Limitations
- Static data only — no real-time updates
- Tamil Nadu GTFS availability is limited; MTC Chennai has partial data
- No seat availability or live bus tracking
- Fallback: "Schedule not available — Book via RedBus" with deep link

---

## 5. 🗄️ Supabase (Auth, Trips, Profile)

| Field | Details |
|---|---|
| **Provider** | Supabase |
| **Portal** | [supabase.com](https://supabase.com) |
| **Free Tier** | 500MB DB, 50MB storage, 50k MAU |
| **Auth** | Anon key (client) + Service role key (server) |
| **Used In** | `services/supabase/` |

### `.env` Variables
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Features Used
| Feature | Used For | File |
|---|---|---|
| GoTrue Auth | Phone OTP / Email sign-in | `auth.service.ts` |
| PostgreSQL | `profiles`, `saved_trips` tables | `trips.service.ts` |
| Row Level Security | User can only see own trips | Supabase dashboard |
| Realtime (future) | Live trip status push | Not in Phase 1 |

---

## 6. 🗺️ OpenStreetMap + react-native-maps (Map Display)

| Field | Details |
|---|---|
| **Provider** | OpenStreetMap (tiles) + `react-native-maps` |
| **Portal** | [openstreetmap.org](https://openstreetmap.org) |
| **Free Tier** | Fully free (open data) |
| **Auth** | None |
| **Used In** | `components/map/` |

### No `.env` needed
OSM tiles are loaded from public CDN — no API key required.

---

## Summary Table

| # | Platform | Mode | Free Tier | `.env` Key(s) |
|---|---|---|---|---|
| 1 | Indian Rail API (RapidAPI) | 🚆 Train | ~500 req/day | `RAPIDAPI_KEY`, `INDIAN_RAIL_API_HOST` |
| 2 | AviationStack | ✈️ Flight | 100 req/month | `AVIATIONSTACK_KEY`, `AVIATIONSTACK_BASE_URL` |
| 3 | Uber Developer API | 🚗 Cab | Free (estimates) | `UBER_SERVER_TOKEN`, `UBER_CLIENT_ID`, `UBER_BASE_URL` |
| 4 | GTFS Static Feeds | 🚌 Bus | Free (open data) | `GTFS_FEED_URL` |
| 5 | Supabase | 🗄️ Backend | 500MB / 50k MAU | `SUPABASE_URL`, `SUPABASE_ANON_KEY` |
| 6 | OpenStreetMap | 🗺️ Map | Fully free | _(none)_ |
