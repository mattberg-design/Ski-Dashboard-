# Le Grand Bornand — Ski Dashboard

A responsive React/Vite dashboard for resort conditions, a searchable piste directory, and mountain weather.

## Run locally

```bash
npm install
npm run dev
```

## Data notes

- Weather is loaded from the Open-Meteo forecast API for 45.905° N, 6.425° E at a requested elevation of 2,100 m. Open-Meteo's daily forecast supports up to 16 days; the 30-day view shows those forecast days and explicitly marks the remaining days as outside the daily forecast horizon. It does not invent day-by-day predictions for days 17–30.
- Piste names and resort-wide overview figures are based on publicly available resort-map information. Individual piste length, start/end elevations, gradients, difficulty classification, and live status are not published in the data available to this dashboard, so those values are deliberately shown as unlisted rather than presented as precise facts. Check the [official resort documentation and maps](https://en.legrandbornand.com/stay/documentation-and-maps/) for current piste classifications and operational information.
- The forecast is informational only and is not a substitute for resort notices, avalanche bulletins, or mountain safety advice.
