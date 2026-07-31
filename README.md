# Atmosphere — Modern Weather Dashboard 🌤️

Atmosphere is a modern, responsive, high-performance Weather Dashboard web application crafted with vanilla HTML5, CSS3, and modern JavaScript (ES6+). Featuring a glassmorphism user interface, dynamic weather ambient backgrounds, interactive particle canvas animations, and comprehensive weather metrics, Atmosphere is designed to offer an experience suitable for a software engineering portfolio.

---

## 🌟 Key Features

### 🔍 Weather Search & Geolocation
- **City Search**: Search live weather for any city worldwide with input trimming, empty check prevention, and Enter key / button triggers.
- **Recent Search History**: Persistent search history chips saved in `localStorage` for one-click re-searching.
- **Geolocation**: Instant "My Location" detection using the browser Geolocation API and reverse geocoding.

### 🌡️ Real-Time Current Weather & Metrics
- **Core Metrics**: Temperature (°C / °F), feels-like temperature, weather status text, high/low range, and SVG weather graphics.
- **Air Quality Index (AQI)**: Color-coded air quality severity badge with PM2.5 particle density.
- **UV Index Meter**: Daily maximum UV index reading with sun protection guidance.
- **Wind Compass**: Live wind speed (km/h or mph) with a rotating compass needle reflecting cardinal wind direction.
- **Humidity & Pressure**: Humidity percentage, dew point calculation, and barometric surface pressure (hPa).
- **Sun Schedule**: Sunrise and sunset local times.
- **Smart Recommendations**: Dynamic clothing and safety advice based on current weather conditions (e.g., umbrella reminders, freezing alerts, sunscreen recommendations).

### 📅 Forecasts & Timelines
- **24-Hour Hourly Timeline**: Interactive horizontal scroll slider showing temperature and precipitation probability (`pop`) for the next 24 hours.
- **5-Day Daily Forecast**: Min/Max temperature visual range bars and daily condition summaries.

### 🎨 Visual Design & Dynamic Backgrounds
- **Glassmorphism Theme System**: Translucent frosted panels, glowing borders, and backdrop blur filters.
- **Live Canvas Particle Engine**: Real-time atmospheric animations (falling rain drops, floating snowflakes, twinkling stars, and sunbeams).
- **Adaptive Color Themes**: Auto-switching ambient gradients based on weather state (Clear Day, Clear Night, Clouds, Rain, Thunderstorm, Snow, Mist/Fog).

### ⚙️ User Experience & Reliability
- **Unit Toggle Switch**: Seamless instant conversion between Celsius (°C) and Fahrenheit (°F).
- **Loading Overlay**: Glassmorphism skeleton spinner while fetching API payloads.
- **User-Friendly Error Handling**: Accessible auto-dismissing toast notifications for invalid city names or network issues.
- **Responsive Layout**: Fully optimized across desktop (1200px+), tablet (768px), and mobile viewports.

---

## 🛠️ Tech Stack

- **HTML5**: Semantic document structure with accessibility (`aria-*`) attributes.
- **CSS3**: Native CSS Custom Properties (Variables), Flexbox & Grid layouts, Glassmorphism backdrop filters, and keyframe animations. No utility frameworks used.
- **JavaScript (ES6+)**: Vanilla JS modules (`api.js`, `ui.js`, `app.js`), `async/await`, Fetch API, and HTML5 Canvas API.
- **Weather APIs**:
  - **Open-Meteo API** *(Default, Zero-Configuration free weather API)*
  - **OpenStreetMap Nominatim API** *(Geocoding & Reverse Geocoding)*
  - **OpenWeatherMap API / WeatherAPI** *(Supported via `js/api.js` configuration)*

---

## 📁 Project Folder Structure

```
weather-dashboard/
│
├── index.html          # Main HTML5 entry point
├── css/
│   └── style.css       # Design system, glassmorphism tokens & responsive themes
├── js/
│   ├── app.js          # Main application controller, state & event handlers
│   ├── api.js          # API data fetching module (Open-Meteo / OpenWeatherMap)
│   └── ui.js           # DOM renderer, SVG icons & Canvas particle engine
├── assets/
│   ├── icons/          # SVG Weather Icon assets
│   └── images/         # Static images / screenshot assets
└── README.md           # Engineering documentation
```

---

## 🚀 Setup & Installation

### Option 1: Direct File Launch
Simply double-click `index.html` or open it directly in any modern web browser (Chrome, Safari, Firefox, Edge).

### Option 2: Local HTTP Development Server (Recommended)
Run a lightweight HTTP server using Python or Node.js:

#### Using Python 3:
```bash
cd weather-dashboard
python3 -m http.server 8000
```
Then navigate to `http://localhost:8000` in your browser.

#### Using Node.js (`npx serve`):
```bash
cd weather-dashboard
npx serve .
```

---

## 🔑 API Configuration & Switch Guide

By default, Atmosphere uses **Open-Meteo** and **OpenStreetMap Nominatim**, which require **zero API keys** and work out of the box immediately.

If you wish to switch to **OpenWeatherMap**:
1. Open `js/api.js` in your code editor.
2. Update the `CONFIG` object at the top of the file:
```javascript
const CONFIG = {
    USE_OPENWEATHERMAP: true,
    OPENWEATHER_API_KEY: 'YOUR_OPENWEATHERMAP_API_KEY_HERE',
    // ...
};
```

---

## 🔮 Future Improvements

- [ ] Interactive Weather Radar Map integration (using Leaflet.js / OpenLayers).
- [ ] Push notifications for severe weather alerts (storms, high winds).
- [ ] Export 5-day forecast data to PDF or CSV.
- [ ] Weather historical trends graph (Chart.js integration).

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
