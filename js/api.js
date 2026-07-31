/**
 * Atmosphere Weather Dashboard — API Module
 * Handles geocoding, reverse geocoding, current weather, hourly forecast,
 * 5-day forecast, air quality (AQI), and UV index data fetching.
 */

const API = (function () {
    // API Configuration
    // Set USE_OPENWEATHERMAP to true and provide OPENWEATHER_API_KEY if desired.
    // Default is Open-Meteo (Zero-configuration, completely free, no API key required).
    const CONFIG = {
        USE_OPENWEATHERMAP: false,
        OPENWEATHER_API_KEY: '', // Optional: Insert your OpenWeatherMap API key here
        OPEN_METEO_BASE: 'https://api.open-meteo.com/v1/forecast',
        OPEN_METEO_AIR_QUALITY_BASE: 'https://air-quality-api.open-meteo.com/v1/air-quality',
        NOMINATIM_GEOCODE_BASE: 'https://nominatim.openstreetmap.org/search',
        NOMINATIM_REVERSE_BASE: 'https://nominatim.openstreetmap.org/reverse'
    };

    /**
     * Maps WMO Weather Interpretation Codes (from Open-Meteo) to standard conditions and icon codes
     * @param {number} code - WMO weather code
     * @param {boolean} isNight - Whether it is night time
     * @returns {Object} { description: string, iconType: string, themeClass: string }
     */
    function parseWMOCode(code, isNight = false) {
        const timeSuffix = isNight ? '-night' : '-day';

        switch (code) {
            case 0:
                return {
                    description: isNight ? 'Clear Night' : 'Clear Sky',
                    iconType: isNight ? 'clear-night' : 'clear-day',
                    themeClass: isNight ? 'theme-clear-night' : 'theme-clear-day'
                };
            case 1:
            case 2:
                return {
                    description: 'Mainly Clear',
                    iconType: isNight ? 'partly-cloudy-night' : 'partly-cloudy-day',
                    themeClass: isNight ? 'theme-clouds-night' : 'theme-clouds-day'
                };
            case 3:
                return {
                    description: 'Overcast & Cloudy',
                    iconType: 'cloudy',
                    themeClass: isNight ? 'theme-clouds-night' : 'theme-clouds-day'
                };
            case 45:
            case 48:
                return {
                    description: 'Fog & Depositing Rime',
                    iconType: 'fog',
                    themeClass: 'theme-mist'
                };
            case 51:
            case 53:
            case 55:
                return {
                    description: 'Light Drizzle',
                    iconType: 'drizzle',
                    themeClass: 'theme-rain'
                };
            case 56:
            case 57:
                return {
                    description: 'Freezing Drizzle',
                    iconType: 'freezing-rain',
                    themeClass: 'theme-rain'
                };
            case 61:
            case 63:
                return {
                    description: 'Moderate Rain',
                    iconType: 'rain',
                    themeClass: 'theme-rain'
                };
            case 65:
            case 66:
            case 67:
                return {
                    description: 'Heavy Downpour Rain',
                    iconType: 'heavy-rain',
                    themeClass: 'theme-rain'
                };
            case 71:
            case 73:
            case 75:
            case 77:
                return {
                    description: 'Snowfall',
                    iconType: 'snow',
                    themeClass: 'theme-snow'
                };
            case 80:
            case 81:
            case 82:
                return {
                    description: 'Rain Showers',
                    iconType: 'rain-showers',
                    themeClass: 'theme-rain'
                };
            case 85:
            case 86:
                return {
                    description: 'Snow Showers',
                    iconType: 'snow-showers',
                    themeClass: 'theme-snow'
                };
            case 95:
            case 96:
            case 99:
                return {
                    description: 'Thunderstorm with Hail',
                    iconType: 'thunderstorm',
                    themeClass: 'theme-thunderstorm'
                };
            default:
                return {
                    description: 'Cloudy',
                    iconType: 'cloudy',
                    themeClass: isNight ? 'theme-clouds-night' : 'theme-clouds-day'
                };
        }
    }

    /**
     * Resolves city name to geographic coordinates (lat, lon, city, country)
     * @param {string} cityName - Name of the city to search
     * @returns {Promise<Object>} Location metadata
     */
    async function searchCity(cityName) {
        const trimmedCity = cityName.trim();
        if (!trimmedCity) {
            throw new Error('Please enter a valid city name.');
        }

        try {
            const url = `${CONFIG.NOMINATIM_GEOCODE_BASE}?format=json&q=${encodeURIComponent(trimmedCity)}&limit=1&addressdetails=1`;
            const response = await fetch(url, {
                headers: {
                    'Accept-Language': 'en-US,en;q=0.9'
                }
            });

            if (!response.ok) {
                throw new Error('Network error while searching for city location.');
            }

            const data = await response.json();

            if (!data || data.length === 0) {
                throw new Error(`City "${trimmedCity}" not found. Please check spelling.`);
            }

            const result = data[0];
            const address = result.address || {};

            const resolvedCityName = address.city || address.town || address.village || address.municipality || address.county || result.display_name.split(',')[0];
            const countryCode = (address.country_code || 'UN').toUpperCase();
            const countryName = address.country || '';

            return {
                lat: parseFloat(result.lat),
                lon: parseFloat(result.lon),
                cityName: resolvedCityName,
                countryCode: countryCode,
                countryName: countryName,
                displayName: result.display_name
            };
        } catch (err) {
            console.error('Geocoding error:', err);
            throw err;
        }
    }

    /**
     * Reverse geocodes latitude/longitude coordinates to a city name and country
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<Object>} Location metadata
     */
    async function reverseGeocode(lat, lon) {
        try {
            const url = `${CONFIG.NOMINATIM_REVERSE_BASE}?format=json&lat=${lat}&lon=${lon}&addressdetails=1`;
            const response = await fetch(url, {
                headers: {
                    'Accept-Language': 'en-US,en;q=0.9'
                }
            });

            if (!response.ok) {
                throw new Error('Unable to resolve coordinates to location name.');
            }

            const data = await response.json();
            const address = data.address || {};

            const resolvedCityName = address.city || address.town || address.village || address.suburb || address.county || 'Current Location';
            const countryCode = (address.country_code || 'UN').toUpperCase();

            return {
                lat: parseFloat(lat),
                lon: parseFloat(lon),
                cityName: resolvedCityName,
                countryCode: countryCode,
                countryName: address.country || ''
            };
        } catch (err) {
            console.warn('Reverse geocoding failed, using fallback:', err);
            return {
                lat: parseFloat(lat),
                lon: parseFloat(lon),
                cityName: 'Current Location',
                countryCode: 'GPS',
                countryName: ''
            };
        }
    }

    /**
     * Fetches complete weather data (Current, Hourly, 5-Day Daily, UV, AQI) for given coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<Object>} Weather payload
     */
    async function fetchWeather(lat, lon) {
        try {
            // Build Open-Meteo URL parameters
            const weatherParams = new URLSearchParams({
                latitude: lat,
                longitude: lon,
                current: [
                    'temperature_2m',
                    'relative_humidity_2m',
                    'apparent_temperature',
                    'is_day',
                    'weather_code',
                    'surface_pressure',
                    'wind_speed_10m',
                    'wind_direction_10m'
                ].join(','),
                hourly: [
                    'temperature_2m',
                    'relative_humidity_2m',
                    'precipitation_probability',
                    'weather_code',
                    'is_day',
                    'visibility'
                ].join(','),
                daily: [
                    'weather_code',
                    'temperature_2m_max',
                    'temperature_2m_min',
                    'sunrise',
                    'sunset',
                    'uv_index_max',
                    'precipitation_probability_max'
                ].join(','),
                timezone: 'auto'
            });

            // Build Air Quality URL parameters
            const aqiParams = new URLSearchParams({
                latitude: lat,
                longitude: lon,
                current: ['us_aqi', 'pm2_5', 'pm10'].join(','),
                timezone: 'auto'
            });

            // Execute parallel API requests
            const [weatherRes, aqiRes] = await Promise.all([
                fetch(`${CONFIG.OPEN_METEO_BASE}?${weatherParams.toString()}`),
                fetch(`${CONFIG.OPEN_METEO_AIR_QUALITY_BASE}?${aqiParams.toString()}`).catch(() => null)
            ]);

            if (!weatherRes.ok) {
                throw new Error(`Weather service returned error code ${weatherRes.status}`);
            }

            const weatherData = await weatherRes.json();
            const aqiData = aqiRes && aqiRes.ok ? await aqiRes.json() : null;

            // Process Current Weather
            const current = weatherData.current;
            const isNight = current.is_day === 0;
            const weatherCondition = parseWMOCode(current.weather_code, isNight);

            // Process Hourly Forecast (Next 24 Hours)
            const hourlyList = [];
            if (weatherData.hourly && weatherData.hourly.time) {
                const times = weatherData.hourly.time;
                const temps = weatherData.hourly.temperature_2m;
                const codes = weatherData.hourly.weather_code;
                const pops = weatherData.hourly.precipitation_probability;
                const isDays = weatherData.hourly.is_day;

                // Find current hour index
                const now = new Date();
                let startIndex = 0;
                for (let i = 0; i < times.length; i++) {
                    if (new Date(times[i]) >= now) {
                        startIndex = i;
                        break;
                    }
                }

                // Slice 24 hours starting from current hour
                for (let i = startIndex; i < Math.min(startIndex + 24, times.length); i++) {
                    const itemNight = isDays[i] === 0;
                    const parsed = parseWMOCode(codes[i], itemNight);
                    hourlyList.push({
                        time: times[i],
                        tempC: Math.round(temps[i]),
                        tempF: Math.round((temps[i] * 9) / 5 + 32),
                        pop: pops[i] || 0,
                        weatherCode: codes[i],
                        iconType: parsed.iconType,
                        description: parsed.description,
                        isNow: i === startIndex
                    });
                }
            }

            // Process 5-Day Daily Forecast
            const dailyList = [];
            if (weatherData.daily && weatherData.daily.time) {
                const times = weatherData.daily.time;
                const maxTemps = weatherData.daily.temperature_2m_max;
                const minTemps = weatherData.daily.temperature_2m_min;
                const codes = weatherData.daily.weather_code;
                const pops = weatherData.daily.precipitation_probability_max;

                for (let i = 0; i < Math.min(5, times.length); i++) {
                    const parsed = parseWMOCode(codes[i], false);
                    dailyList.push({
                        date: times[i],
                        maxTempC: Math.round(maxTemps[i]),
                        minTempC: Math.round(minTemps[i]),
                        maxTempF: Math.round((maxTemps[i] * 9) / 5 + 32),
                        minTempF: Math.round((minTemps[i] * 9) / 5 + 32),
                        pop: pops[i] || 0,
                        weatherCode: codes[i],
                        iconType: parsed.iconType,
                        description: parsed.description
                    });
                }
            }

            // Extract Sunrise, Sunset & UV Index
            const todayDaily = weatherData.daily || {};
            const sunrise = todayDaily.sunrise ? todayDaily.sunrise[0] : null;
            const sunset = todayDaily.sunset ? todayDaily.sunset[0] : null;
            const maxUV = todayDaily.uv_index_max ? todayDaily.uv_index_max[0] : 0;

            // Extract AQI details
            let usAqi = null;
            let pm25 = null;

            if (aqiData && aqiData.current) {
                usAqi = Math.round(aqiData.current.us_aqi || 0);
                pm25 = aqiData.current.pm2_5 ? aqiData.current.pm2_5.toFixed(1) : null;
            }

            // Extract visibility (from first hourly item)
            const visibilityMeters = weatherData.hourly && weatherData.hourly.visibility ? weatherData.hourly.visibility[0] : 10000;
            const visibilityKm = (visibilityMeters / 1000).toFixed(1);

            return {
                current: {
                    tempC: Math.round(current.temperature_2m),
                    tempF: Math.round((current.temperature_2m * 9) / 5 + 32),
                    feelsLikeC: Math.round(current.apparent_temperature),
                    feelsLikeF: Math.round((current.apparent_temperature * 9) / 5 + 32),
                    humidity: Math.round(current.relative_humidity_2m),
                    windSpeedKm: Math.round(current.wind_speed_10m),
                    windSpeedMph: Math.round(current.wind_speed_10m * 0.621371),
                    windDirection: current.wind_direction_10m,
                    pressure: Math.round(current.surface_pressure),
                    isNight: isNight,
                    weatherCode: current.weather_code,
                    condition: weatherCondition.description,
                    iconType: weatherCondition.iconType,
                    themeClass: weatherCondition.themeClass,
                    tempMaxC: dailyList[0] ? dailyList[0].maxTempC : Math.round(current.temperature_2m),
                    tempMinC: dailyList[0] ? dailyList[0].minTempC : Math.round(current.temperature_2m),
                    tempMaxF: dailyList[0] ? dailyList[0].maxTempF : Math.round((current.temperature_2m * 9) / 5 + 32),
                    tempMinF: dailyList[0] ? dailyList[0].minTempF : Math.round((current.temperature_2m * 9) / 5 + 32),
                },
                metrics: {
                    uvIndex: maxUV,
                    aqi: usAqi,
                    pm25: pm25,
                    visibilityKm: visibilityKm,
                    sunriseTime: sunrise,
                    sunsetTime: sunset
                },
                hourly: hourlyList,
                daily: dailyList,
                timezone: weatherData.timezone
            };
        } catch (err) {
            console.error('Weather fetch error:', err);
            throw new Error('Failed to load weather data. Please check connection and try again.');
        }
    }

    // Public API Interface
    return {
        searchCity,
        reverseGeocode,
        fetchWeather
    };
})();
