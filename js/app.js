/**
 * Atmosphere Weather Dashboard — Main Application Controller
 */

(function () {
    // Application State Management
    const AppState = {
        unitSystem: localStorage.getItem('atmosphere_unit') || 'C',
        currentLocation: null,
        weatherData: null,
        searchHistory: JSON.parse(localStorage.getItem('atmosphere_history')) || ['London', 'Tokyo', 'New York']
    };

    // DOM Elements Reference
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchSubmitBtn = document.getElementById('searchSubmitBtn');
    const geoBtn = document.getElementById('geoBtn');
    const unitCelsiusBtn = document.getElementById('unitCelsius');
    const unitFahrenheitBtn = document.getElementById('unitFahrenheit');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    const closeToastBtn = document.getElementById('closeToastBtn');

    /**
     * Initializes Application Events and Initial Weather Load
     */
    async function initApp() {
        // Set unit toggle initial visual state
        UI.updateUnitButtons(AppState.unitSystem);

        // Render Search History Chips
        renderHistory();

        // Bind Event Listeners
        bindEvents();

        // Load Default Initial City
        const defaultCity = AppState.searchHistory[0] || 'London';
        await loadWeatherByCity(defaultCity);
    }

    /**
     * Bind all interactive DOM event listeners
     */
    function bindEvents() {
        // Search Form Submission
        searchForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const query = searchInput.value.trim();

            if (!query) {
                UI.showError('Please enter a city name to search.');
                return;
            }

            await loadWeatherByCity(query);
        });

        // Search Input Text Change (Toggle Clear Button)
        searchInput.addEventListener('input', () => {
            if (searchInput.value.length > 0) {
                clearSearchBtn.classList.remove('hidden');
            } else {
                clearSearchBtn.classList.add('hidden');
            }
        });

        // Clear Search Button Click
        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearSearchBtn.classList.add('hidden');
            searchInput.focus();
        });

        // Geolocation "My Location" Button Click
        geoBtn.addEventListener('click', () => {
            getUserLocation();
        });

        // Unit Toggle Buttons
        unitCelsiusBtn.addEventListener('click', () => {
            setUnitSystem('C');
        });

        unitFahrenheitBtn.addEventListener('click', () => {
            setUnitSystem('F');
        });

        // Clear Search History
        clearHistoryBtn.addEventListener('click', () => {
            AppState.searchHistory = [];
            localStorage.removeItem('atmosphere_history');
            renderHistory();
        });

        // Close Error Toast
        closeToastBtn.addEventListener('click', () => {
            UI.hideError();
        });
    }

    /**
     * Fetches weather data by city name and updates UI
     * @param {string} cityName - Name of the city
     */
    async function loadWeatherByCity(cityName) {
        const trimmed = cityName.trim();
        if (!trimmed) return;

        UI.showLoading();
        searchSubmitBtn.disabled = true;

        try {
            // 1. Resolve city to geographic coordinates
            const locationInfo = await API.searchCity(trimmed);
            AppState.currentLocation = locationInfo;

            // 2. Fetch full weather details
            const weatherData = await API.fetchWeather(locationInfo.lat, locationInfo.lon);
            AppState.weatherData = weatherData;

            // 3. Render into UI
            UI.displayWeather(weatherData, locationInfo, AppState.unitSystem);

            // 4. Save city to search history
            saveToHistory(locationInfo.cityName);

            // Clear input
            searchInput.value = '';
            clearSearchBtn.classList.add('hidden');
        } catch (err) {
            console.error('Failed to load city weather:', err);
            UI.showError(err.message || 'Error fetching weather data.');
        } finally {
            UI.hideLoading();
            searchSubmitBtn.disabled = false;
        }
    }

    /**
     * Uses Browser Geolocation API to fetch user's current coordinates
     */
    function getUserLocation() {
        if (!navigator.geolocation) {
            UI.showError('Geolocation is not supported by your browser.');
            return;
        }

        UI.showLoading();

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                try {
                    // Reverse geocode lat/lon to city name
                    const locationInfo = await API.reverseGeocode(lat, lon);
                    AppState.currentLocation = locationInfo;

                    // Fetch weather
                    const weatherData = await API.fetchWeather(lat, lon);
                    AppState.weatherData = weatherData;

                    // Display Weather
                    UI.displayWeather(weatherData, locationInfo, AppState.unitSystem);

                    if (locationInfo.cityName !== 'Current Location') {
                        saveToHistory(locationInfo.cityName);
                    }
                } catch (err) {
                    UI.showError('Failed to fetch weather for your location.');
                } finally {
                    UI.hideLoading();
                }
            },
            (error) => {
                UI.hideLoading();
                let msg = 'Unable to retrieve your location.';
                if (error.code === error.PERMISSION_DENIED) {
                    msg = 'Location access denied. Please allow location permissions or search manually.';
                }
                UI.showError(msg);
            },
            { timeout: 10000 }
        );
    }

    /**
     * Switches temperature unit system (°C / °F)
     * @param {string} unit - 'C' or 'F'
     */
    function setUnitSystem(unit) {
        if (AppState.unitSystem === unit) return;

        AppState.unitSystem = unit;
        localStorage.setItem('atmosphere_unit', unit);
        UI.updateUnitButtons(unit);

        // Re-render current cached weather data with new unit system
        if (AppState.weatherData && AppState.currentLocation) {
            UI.displayWeather(AppState.weatherData, AppState.currentLocation, AppState.unitSystem);
        }
    }

    /**
     * Saves a searched city to local storage history
     * @param {string} cityName - City name
     */
    function saveToHistory(cityName) {
        if (!cityName) return;

        // Remove existing duplicate (case insensitive)
        AppState.searchHistory = AppState.searchHistory.filter(
            item => item.toLowerCase() !== cityName.toLowerCase()
        );

        // Unshift to top of list
        AppState.searchHistory.unshift(cityName);

        // Limit to max 5 items
        if (AppState.searchHistory.length > 5) {
            AppState.searchHistory.pop();
        }

        // Persist in localStorage
        localStorage.setItem('atmosphere_history', JSON.stringify(AppState.searchHistory));
        renderHistory();
    }

    /**
     * Renders search history chips
     */
    function renderHistory() {
        UI.renderSearchHistory(AppState.searchHistory, (selectedCity) => {
            loadWeatherByCity(selectedCity);
        });
    }

    // Initialize application when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})();
