# Ship Finder

A web-based ship identification app that uses your device's camera and TensorFlow.js to detect boats passing by, then cross-references them with MarineTraffic AIS data to identify vessels and notify you when something interesting comes through.

## How It Works

1. **Camera Detection** — Point your device camera at a waterway. TensorFlow.js (COCO-SSD model) runs in-browser to detect boats in the video feed every ~2 seconds.
2. **Geolocation** — The app requests your browser's location to create a geofenced search area around your position.
3. **Vessel Lookup** — When a boat is detected, the app queries the MarineTraffic API (via a local proxy server) for all vessels in your area.
4. **Interest Scoring** — Each vessel is scored for "interestingness" based on type, size, speed, age, and visit frequency.
5. **Notifications** — Pop-up notifications appear for interesting ships (military vessels, historic ships, unusually large/fast ones, etc.).

## Features

- Real-time boat detection via camera using TensorFlow.js COCO-SSD
- Bounding box overlay on detected boats in the camera feed
- Geofenced vessel search using browser Geolocation API
- MarineTraffic AIS API integration for vessel identification
- Interest scoring algorithm that learns regular visitors over time
- Toast-style pop-up notifications + browser Notification API support
- Mock data mode for testing without an API key
- Configurable settings (detection interval, confidence threshold, geofence radius, interest threshold)
- Dark-themed responsive UI (works on desktop and mobile)

## Interest Scoring

The app rates each vessel on a score to determine if it's worth notifying you about:

| Factor | Score |
|--------|-------|
| Military/naval vessel | +50 |
| Historic vessel (built before 1970) | +40 |
| Very large (>300m) | +35 |
| Very fast (>30 knots) | +30 |
| Research vessel | +25 |
| Unusual type (sailing, icebreaker) | +20 |
| First sighting | +10 |
| Regular ferry (seen >3 times) | -50 |
| Very frequent visitor (seen >10 times) | -30 |

Vessels scoring **20+** trigger a notification. The threshold is configurable in settings.

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- A modern browser with camera support (Chrome, Firefox, Edge, Safari)
- *(Optional)* A [MarineTraffic API key](https://www.marinetraffic.com/en/ais-api-services) for live vessel data

## Installation

```bash
# Clone the repository
git clone https://github.com/vasjab/ship-finder.git
cd ship-finder

# Install frontend dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

## Configuration

### MarineTraffic API Key (Optional)

The app works out of the box with **mock data** for testing. To use real vessel data:

1. Get an API key from [MarineTraffic API Services](https://www.marinetraffic.com/en/ais-api-services)
2. Either:
   - Set it as an environment variable: `export MARINE_TRAFFIC_API_KEY=your_key_here`
   - Or enter it in the app's Settings panel (gear icon)
3. Uncheck "Use mock data" in Settings

## Usage

### Start both servers (recommended)

```bash
npm run dev
```

This starts the Vite dev server (frontend, port 5173) and the Express proxy server (backend, port 3001) concurrently.

### Start servers separately

```bash
# Terminal 1 — API proxy server
npm run dev:server

# Terminal 2 — Frontend dev server
npm run dev:frontend
```

### Open the app

Navigate to `http://localhost:5173` in your browser.

1. **Grant permissions** — Allow camera and location access when prompted
2. **Start camera** — Click "Start Camera" to begin boat detection
3. **Watch for ships** — The app will detect boats in the camera feed and look up vessel data
4. **Check notifications** — Interesting ships trigger pop-up notifications in the top-right corner

## Project Structure

```
ship-finder/
├── server/
│   ├── index.js              # Express proxy for MarineTraffic API
│   └── package.json
├── src/
│   ├── components/
│   │   ├── CameraFeed.tsx     # Camera video + detection overlay
│   │   ├── Settings.tsx       # Settings modal
│   │   ├── ShipInfo.tsx       # Vessel info sidebar
│   │   ├── ShipNotification.tsx # Toast notifications
│   │   └── StatusBar.tsx      # Status indicators
│   ├── hooks/
│   │   ├── useBoatDetection.ts # TF.js COCO-SSD detection loop
│   │   ├── useCamera.ts       # Camera stream management
│   │   ├── useGeolocation.ts  # Browser geolocation
│   │   └── useMarineTraffic.ts # API polling + vessel state
│   ├── services/
│   │   ├── interestingDetector.ts # Vessel scoring algorithm
│   │   ├── marineTrafficApi.ts    # API client
│   │   └── mockData.ts           # Mock vessel data
│   ├── types/
│   │   └── vessel.ts          # TypeScript interfaces
│   ├── App.tsx                # Main app component
│   ├── App.css                # Styles
│   ├── main.tsx               # Entry point
│   └── index.css              # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example
```

## Building for Production

```bash
npm run build
```

Output is in the `dist/` directory. Serve it with any static file server. The Express proxy server still needs to run separately for API calls.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Detection**: TensorFlow.js, COCO-SSD model
- **Backend**: Node.js, Express
- **APIs**: MarineTraffic AIS API, Browser Geolocation API, MediaDevices API, Notifications API

## License

MIT
