# Weather App

Weather app built with HTML, CSS and vanilla JavaScript. It fetches real-time data from the [OpenWeatherMap API](https://openweathermap.org/api).

**Live demo:** https://veronikaweatherapp.netlify.app/

## Features

- Current weather for any city: temperature, humidity and wind speed
- Weather by your location (geolocation)
- 5-day forecast with a temperature chart ([Chart.js](https://www.chartjs.org/))
- Switch between °C and °F
- Search history and last city remembered in `localStorage`
- Background colour changes with the weather

## Run locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Note on the API key

The OpenWeatherMap key lives in `script.js`. In a purely client-side app the key is always visible in the browser, so use only a free-tier key here. For a production app the request would go through a small backend or serverless function that keeps the key secret.
