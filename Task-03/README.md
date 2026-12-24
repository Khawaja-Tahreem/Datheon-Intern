# SkyPulse — Real-Time Weather Forecast & Climate Telemetry App
Datheon Full Stack Web Development Internship · Task 03

SkyPulse is a responsive weather dashboard using live Open-Meteo API requests with JavaScript Fetch and async/await.

## Run
1. Extract the ZIP.
2. Open `Task-03/index.html` in a modern browser with internet access.
3. Search for a city or choose one of the quick-city buttons. Choose an alternative location if multiple cities match.

No API key, package installation, build step, or backend is needed. The free API is intended for non-commercial use; normal Open-Meteo terms apply.

## Features
- Global city search and matching locations through the Open-Meteo Geocoding API
- Current temperature, condition, feels-like, high and low
- Relative humidity, wind speed and direction, sea-level atmospheric pressure, cloud cover, precipitation, sunrise and sunset
- Five-day forecast with temperature range bars; next twelve hours of temperature and precipitation probability
- Dynamic, animated weather scenes, day/night appearance, responsive layouts and reduced-motion support
- Celsius/Fahrenheit and light/dark mode with saved preferences
- Loading spinner, retry, invalid-city handling, HTTP/network error handling, request timeout and cancellation
- Latest loaded location and preferences stored locally; no hardcoded sample weather

## Deployment
Upload the entire `Task-03` folder to the existing GitHub repository, alongside Task-01 and Task-02. With GitHub Pages publishing from main / (root), the intended URL is:
https://khawaja-tahreem.github.io/Datheon-Intern/Task-03/

## Test checklist
- Search Islamabad, London, Tokyo; select a matching location if offered.
- Verify the current weather and daily/hourly outlook load.
- Try a nonexistent city to confirm error handling; try a valid city again.
- Switch C/F and dark/light; reload to check preferences persist.
- Disconnect internet and refresh to verify error and retry.
- Open on a mobile-sized viewport.

## Technology & credits
HTML5, CSS3, JavaScript (ES6+), Fetch API.
Current weather is derived from weather model data, not a direct local station measurement.
Weather and forecast: [Open-Meteo](https://open-meteo.com/).
Location data: [GeoNames](https://www.geonames.org/).
Fonts: Inter and Space Grotesk, supplied with SIL Open Font License notices in fonts/.
