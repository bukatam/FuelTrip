# FuelTrip

Plan your trip fill-up and find the cheapest nearby gas stations with live data.

## Quick start

```bash
npm install
cp .env.example .env.local
# Add CARDOG_API_KEY to .env.local (see below)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Live data sources

| Data | API | Key required |
|------|-----|----------------|
| **Location** (ZIP / city → lat/lng) | [Zippopotam](https://zippopotam.us) + [OpenStreetMap Nominatim](https://nominatim.org) | No |
| **Gas stations & prices** | [Cardog](https://cardog.app) (recommended) | `CARDOG_API_KEY` |
| **Gas stations (diesel only)** | [OilPriceAPI](https://www.oilpriceapi.com) | `OILPRICEAPI_KEY` |
| **Vehicle MPG & fuel type** | [EPA Fuel Economy](https://www.fueleconomy.gov/feg/ws/) | No |
| **Tank size** | Estimated from EPA vehicle class | No |

### Get a Cardog API key (recommended)

1. Create an account at [cardog.app](https://cardog.app)
2. Copy your API key into `.env.local`:

```env
CARDOG_API_KEY=your_key_here
```

3. Restart the dev server: `npm run dev`

Cardog returns real station addresses, coordinates, and prices for regular, midgrade, premium, and diesel near your location.

### OilPriceAPI (diesel-only fallback)

If you only have OilPriceAPI, station search works for **diesel** fuel type. Regular/midgrade/premium need Cardog.

```env
OILPRICEAPI_KEY=your_key_here
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (port 5173) |
| `npm run dev:clean` | Clear `.next` cache and start dev |
| `npm run build` | Production build |
| `npm run start` | Run production build |

## Project structure

- `src/app/api/geocode` — ZIP / city geocoding
- `src/app/api/stations` — nearby station prices
- `src/app/api/vehicle` — EPA year/make/model/MPG lookup
- `src/lib/providers/` — Cardog, OilPriceAPI, geocoding integrations
