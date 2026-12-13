# Railway

A responsive, mobile-first demo rail journey companion with train running status, station and route searches, a journey timeline, a fixed sample PNR lookup, and saved/recent journeys.

## Run locally

This is a dependency-free static web app. With Node.js installed, run the included local server from the repository directory:

```bash
node serve.mjs
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). You can also open `index.html` directly in a modern browser, though browser storage may be restricted for local files.

## Demo data and privacy

Train schedules, running positions, delays, platforms, and the PNR result are illustrative sample data. They are not live, verified, or affiliated with Indian Railways and should not be used to make travel decisions. No railway service or API is contacted. Saved and recent journeys are stored only in this browser's local storage.

## Included in this first release

- Search sample trains by number or name, with suggestions and quick picks.
- View a route timeline with stop times, current-stop indication, delay, and platform labels.
- Search sample route stops by station name or code and open a matching train.
- Search sample train routes between an origin and destination, and swap the stations.
- View the sample PNR result only for the published demo number; other values are never presented as real bookings.
- Save journeys and revisit recent searches on the same device.

## Project files

- `index.html` — semantic app shell and search forms.
- `styles.css` — responsive layout and visual design.
- `app.js` — sample data, interactions, and local persistence.
- `serve.mjs` — zero-dependency local development server.
