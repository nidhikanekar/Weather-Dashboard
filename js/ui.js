/**
 * Atmosphere Weather Dashboard — UI Renderer & Particle Animation Module
 */

const UI = (function () {
    // DOM Elements Cache
    const elements = {
        body: document.body,
        canvas: document.getElementById('weatherCanvas'),
        cityName: document.getElementById('cityName'),
        countryBadge: document.getElementById('countryBadge'),
        localTime: document.getElementById('localTime'),
        currentTemp: document.getElementById('currentTemp'),
        tempUnitDisplay: document.getElementById('tempUnitDisplay'),
        weatherCondition: document.getElementById('weatherCondition'),
        feelsLikeTemp: document.getElementById('feelsLikeTemp'),
        tempMax: document.getElementById('tempMax'),
        tempMin: document.getElementById('tempMin'),
        weatherIconContainer: document.getElementById('weatherIconContainer'),
        recommendationCard: document.getElementById('recommendationCard'),
        recIcon: document.getElementById('recIcon'),
        recText: document.getElementById('recText'),
        aqiValue: document.getElementById('aqiValue'),
        aqiStatus: document.getElementById('aqiStatus'),
        aqiProgress: document.getElementById('aqiProgress'),
        aqiDetail: document.getElementById('aqiDetail'),
        uvValue: document.getElementById('uvValue'),
        uvStatus: document.getElementById('uvStatus'),
        uvProgress: document.getElementById('uvProgress'),
        uvAdvice: document.getElementById('uvAdvice'),
        windSpeed: document.getElementById('windSpeed'),
        windSpeedUnit: document.getElementById('windSpeedUnit'),
        compassNeedle: document.getElementById('compassNeedle'),
        windDirectionText: document.getElementById('windDirectionText'),
        humidityVal: document.getElementById('humidityVal'),
        dewPointText: document.getElementById('dewPointText'),
        pressureVal: document.getElementById('pressureVal'),
        pressureTrend: document.getElementById('pressureTrend'),
        sunriseTime: document.getElementById('sunriseTime'),
        sunsetTime: document.getElementById('sunsetTime'),
        hourlyTimeline: document.getElementById('hourlyTimeline'),
        dailyForecastList: document.getElementById('dailyForecastList'),
        searchHistory: document.getElementById('searchHistory'),
        historyList: document.getElementById('historyList'),
        errorToast: document.getElementById('errorToast'),
        errorMessage: document.getElementById('errorMessage'),
        loadingOverlay: document.getElementById('loadingOverlay'),
        unitCelsiusBtn: document.getElementById('unitCelsius'),
        unitFahrenheitBtn: document.getElementById('unitFahrenheit')
    };

    // Canvas Particle Animation Engine State
    let canvasCtx = null;
    let animationFrameId = null;
    let particles = [];
    let currentParticleType = 'clear';

    /**
     * High Quality SVG Weather Icon Generator
     * @param {string} type - Weather icon type identifier
     * @returns {string} SVG HTML string
     */
    function getSVGIcon(type) {
        switch (type) {
            case 'clear-day':
                return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#fbbf24"/><path d="M32 6v6M32 52v6M6 32h6M52 32h6M13.6 13.6l4.2 4.2M46.2 46.2l4.2 4.2M13.6 50.4l4.2-4.2M46.2 17.8l4.2-4.2" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/></svg>`;
            case 'clear-night':
                return `<svg viewBox="0 0 64 64"><path d="M42 12A20 20 0 1 1 20 40a16 16 0 0 0 22-28z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/><circle cx="48" cy="18" r="2" fill="#fff"/><circle cx="54" cy="28" r="1.5" fill="#fff"/></svg>`;
            case 'partly-cloudy-day':
                return `<svg viewBox="0 0 64 64"><circle cx="24" cy="22" r="10" fill="#fbbf24"/><path d="M46 44A12 12 0 0 0 35.2 26.5 16 16 0 0 0 18 36a12 12 0 0 0 2 24h26a10 10 0 0 0 0-20z" fill="#e2e8f0" opacity="0.95"/></svg>`;
            case 'partly-cloudy-night':
                return `<svg viewBox="0 0 64 64"><path d="M28 14A14 14 0 1 1 14 34a12 12 0 0 0 14-20z" fill="#cbd5e1"/><path d="M48 46A10 10 0 0 0 38 30a14 14 0 0 0 -16 10 10 10 0 0 0 2 20h24a8 8 0 0 0 0-14z" fill="#94a3b8" opacity="0.9"/></svg>`;
            case 'cloudy':
                return `<svg viewBox="0 0 64 64"><path d="M46 44A12 12 0 0 0 35.2 26.5 16 16 0 0 0 18 36a12 12 0 0 0 2 24h26a10 10 0 0 0 0-20z" fill="#cbd5e1"/></svg>`;
            case 'rain':
            case 'rain-showers':
                return `<svg viewBox="0 0 64 64"><path d="M46 38A12 12 0 0 0 35.2 20.5 16 16 0 0 0 18 30a12 12 0 0 0 2 24h26a10 10 0 0 0 0-20z" fill="#94a3b8"/><line x1="22" y1="52" x2="18" y2="60" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="52" x2="28" y2="60" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><line x1="42" y1="52" x2="38" y2="60" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/></svg>`;
            case 'heavy-rain':
            case 'drizzle':
                return `<svg viewBox="0 0 64 64"><path d="M46 36A12 12 0 0 0 35.2 18.5 16 16 0 0 0 18 28a12 12 0 0 0 2 24h26a10 10 0 0 0 0-20z" fill="#64748b"/><line x1="20" y1="50" x2="16" y2="62" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/><line x1="30" y1="50" x2="26" y2="62" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/><line x1="40" y1="50" x2="36" y2="62" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/></svg>`;
            case 'thunderstorm':
                return `<svg viewBox="0 0 64 64"><path d="M46 34A12 12 0 0 0 35.2 16.5 16 16 0 0 0 18 26a12 12 0 0 0 2 24h26a10 10 0 0 0 0-20z" fill="#475569"/><polygon points="30 44 24 54 32 54 28 64 38 50 30 50" fill="#fbbf24"/></svg>`;
            case 'snow':
            case 'snow-showers':
                return `<svg viewBox="0 0 64 64"><path d="M46 38A12 12 0 0 0 35.2 20.5 16 16 0 0 0 18 30a12 12 0 0 0 2 24h26a10 10 0 0 0 0-20z" fill="#cbd5e1"/><circle cx="22" cy="56" r="2.5" fill="#e0f2fe"/><circle cx="32" cy="58" r="2.5" fill="#e0f2fe"/><circle cx="42" cy="54" r="2.5" fill="#e0f2fe"/></svg>`;
            case 'fog':
            default:
                return `<svg viewBox="0 0 64 64"><path d="M12 24h40M8 32h48M16 40h32M12 48h40" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/></svg>`;
        }
    }

    /**
     * Converts wind degrees to compass cardinal direction
     * @param {number} deg - Wind direction in degrees
     * @returns {string} Cardinal direction (e.g. N, NE, E, SE, S, SW, W, NW)
     */
    function degreesToCardinal(deg) {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const index = Math.round(deg / 22.5) % 16;
        return directions[index] || 'N';
    }

    /**
     * Format ISO time string into readable 12-hour or 24-hour time
     * @param {string} isoString - Date string
     * @returns {string} Formatted time string
     */
    function formatTime(isoString) {
        if (!isoString) return '--:--';
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    /**
     * Formats Date string to short day name (e.g., Mon, Tue)
     * @param {string} dateStr - YYYY-MM-DD
     * @returns {Object} { dayName: string, dateFormatted: string }
     */
    function formatDay(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        const today = new Date();
        const isToday = date.toDateString() === today.toDateString();

        const dayName = isToday ? 'Today' : date.toLocaleDateString([], { weekday: 'short' });
        const dateFormatted = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

        return { dayName, dateFormatted };
    }

    /**
     * Generates a smart weather recommendation based on weather condition & temperature
     * @param {Object} current - Current weather object
     * @returns {Object} { icon: string, text: string }
     */
    function generateSmartRecommendation(current) {
        const tempC = current.tempC;
        const code = current.weatherCode;

        if (code >= 95) {
            return { icon: '⚡', text: 'Thunderstorm alert! Stay indoors and keep away from electrical appliances.' };
        } else if (code >= 51 && code <= 67) {
            return { icon: '☔', text: 'Rain expected today. Remember to carry an umbrella or raincoat!' };
        } else if (code >= 71 && code <= 86) {
            return { icon: '❄️', text: 'Snowy conditions outside. Bundle up with heavy winter coat, gloves, and boots.' };
        } else if (tempC <= 5) {
            return { icon: '🧥', text: 'Freezing weather! Wear a heavy coat, scarf, and warm layers.' };
        } else if (tempC <= 15) {
            return { icon: '🧥', text: 'Cool and brisk weather. A light jacket or sweater is recommended.' };
        } else if (tempC >= 30) {
            return { icon: '🕶️', text: 'Hot sun ahead! Stay hydrated, wear light cotton clothes, and apply sunscreen.' };
        } else if (current.humidity >= 85) {
            return { icon: '💧', text: 'High humidity today. Stay hydrated and stay in well-ventilated areas.' };
        } else {
            return { icon: '☀️', text: 'Pleasant and mild weather. Great day for outdoor activities and walks!' };
        }
    }

    /**
     * Render Air Quality Index status & progress bar
     */
    function renderAQI(aqi, pm25) {
        if (aqi === null || aqi === undefined) {
            elements.aqiValue.textContent = 'N/A';
            elements.aqiStatus.textContent = 'Unavailable';
            elements.aqiProgress.style.width = '0%';
            elements.aqiDetail.textContent = 'PM2.5: N/A';
            return;
        }

        elements.aqiValue.textContent = aqi;
        elements.aqiDetail.textContent = pm25 ? `PM2.5: ${pm25} µg/m³` : 'Standard monitoring';

        let status = 'Good';
        let color = 'var(--accent-green)';
        let percent = Math.min((aqi / 300) * 100, 100);

        if (aqi <= 50) {
            status = 'Good';
            color = 'var(--accent-green)';
        } else if (aqi <= 100) {
            status = 'Moderate';
            color = 'var(--accent-amber)';
        } else if (aqi <= 150) {
            status = 'Unhealthy (Sensitive)';
            color = '#f97316';
        } else if (aqi <= 200) {
            status = 'Unhealthy';
            color = 'var(--accent-red)';
        } else {
            status = 'Hazardous';
            color = 'var(--accent-purple)';
        }

        elements.aqiStatus.textContent = status;
        elements.aqiStatus.style.color = color;
        elements.aqiProgress.style.width = `${percent}%`;
        elements.aqiProgress.style.backgroundColor = color;
    }

    /**
     * Render UV Index status & progress bar
     */
    function renderUV(uv) {
        const uvVal = Math.round(uv || 0);
        elements.uvValue.textContent = uvVal;

        let status = 'Low';
        let advice = 'No protection required';
        let color = 'var(--accent-green)';
        let percent = Math.min((uvVal / 11) * 100, 100);

        if (uvVal <= 2) {
            status = 'Low';
            advice = 'Safe sun exposure';
            color = 'var(--accent-green)';
        } else if (uvVal <= 5) {
            status = 'Moderate';
            advice = 'Wear sunglasses & hat';
            color = 'var(--accent-amber)';
        } else if (uvVal <= 7) {
            status = 'High';
            advice = 'Apply SPF 30+ sunscreen';
            color = '#f97316';
        } else if (uvVal <= 10) {
            status = 'Very High';
            advice = 'Seek shade during midday';
            color = 'var(--accent-red)';
        } else {
            status = 'Extreme';
            advice = 'Avoid sun 10 AM - 4 PM';
            color = 'var(--accent-purple)';
        }

        elements.uvStatus.textContent = status;
        elements.uvStatus.style.color = color;
        elements.uvAdvice.textContent = advice;
        elements.uvProgress.style.width = `${percent}%`;
        elements.uvProgress.style.backgroundColor = color;
    }

    /**
     * Renders entire weather dashboard state into DOM
     * @param {Object} data - Processed weather data object from API
     * @param {Object} locationInfo - City, country details
     * @param {string} unitSystem - 'C' or 'F'
     */
    function displayWeather(data, locationInfo, unitSystem = 'C') {
        const current = data.current;
        const metrics = data.metrics;
        const useFahrenheit = unitSystem === 'F';

        // 1. Update Hero Card Info
        elements.cityName.textContent = locationInfo.cityName;
        elements.countryBadge.textContent = locationInfo.countryCode;

        // Local Time formatting
        const now = new Date();
        elements.localTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', weekday: 'short' });

        // Temperature & Units
        const displayTemp = useFahrenheit ? current.tempF : current.tempC;
        const displayFeels = useFahrenheit ? current.feelsLikeF : current.feelsLikeC;
        const displayMax = useFahrenheit ? current.tempMaxF : current.tempMaxC;
        const displayMin = useFahrenheit ? current.tempMinF : current.tempMinC;

        elements.currentTemp.textContent = displayTemp;
        elements.tempUnitDisplay.textContent = `°${unitSystem}`;
        elements.weatherCondition.textContent = current.condition;
        elements.feelsLikeTemp.textContent = displayFeels;
        elements.tempMax.textContent = displayMax;
        elements.tempMin.textContent = displayMin;

        // SVG Weather Icon
        elements.weatherIconContainer.innerHTML = getSVGIcon(current.iconType);

        // Dynamic Background Theme Class update
        elements.body.className = current.themeClass;
        initBackgroundCanvas(current.themeClass);

        // Smart Recommendation
        const rec = generateSmartRecommendation(current);
        elements.recIcon.textContent = rec.icon;
        elements.recText.textContent = rec.text;

        // 2. Update Metric Cards
        renderAQI(metrics.aqi, metrics.pm25);
        renderUV(metrics.uvIndex);

        // Wind
        const windVal = useFahrenheit ? current.windSpeedMph : current.windSpeedKm;
        elements.windSpeed.textContent = windVal;
        elements.windSpeedUnit.textContent = useFahrenheit ? 'mph' : 'km/h';
        elements.compassNeedle.style.transform = `rotate(${current.windDirection}deg)`;
        elements.windDirectionText.textContent = degreesToCardinal(current.windDirection);

        // Humidity
        elements.humidityVal.textContent = current.humidity;
        const dewPointC = Math.round(current.tempC - ((100 - current.humidity) / 5));
        elements.dewPointText.textContent = `Dew point: ${useFahrenheit ? Math.round((dewPointC * 9)/5 + 32) : dewPointC}°`;

        // Pressure
        elements.pressureVal.textContent = current.pressure;

        // Sun Schedule
        elements.sunriseTime.textContent = formatTime(metrics.sunriseTime);
        elements.sunsetTime.textContent = formatTime(metrics.sunsetTime);

        // 3. Render 24-Hour Timeline
        elements.hourlyTimeline.innerHTML = '';
        if (data.hourly && data.hourly.length > 0) {
            data.hourly.forEach((hour) => {
                const hourTemp = useFahrenheit ? hour.tempF : hour.tempC;
                const timeLabel = hour.isNow ? 'Now' : formatTime(hour.time).replace(':00', '');

                const itemHtml = `
                    <div class="hourly-item ${hour.isNow ? 'now' : ''}">
                        <span class="hourly-time">${timeLabel}</span>
                        <div class="hourly-icon">${getSVGIcon(hour.iconType)}</div>
                        <span class="hourly-temp">${hourTemp}°</span>
                        ${hour.pop > 15 ? `<span class="hourly-pop">💧 ${hour.pop}%</span>` : ''}
                    </div>
                `;
                elements.hourlyTimeline.insertAdjacentHTML('beforeend', itemHtml);
            });
        }

        // 4. Render 5-Day Daily Forecast
        elements.dailyForecastList.innerHTML = '';
        if (data.daily && data.daily.length > 0) {
            // Find global min and max for range fill calculation
            let globalMin = Math.min(...data.daily.map(d => useFahrenheit ? d.minTempF : d.minTempC));
            let globalMax = Math.max(...data.daily.map(d => useFahrenheit ? d.maxTempF : d.maxTempC));
            let range = globalMax - globalMin || 1;

            data.daily.forEach((day) => {
                const dayMin = useFahrenheit ? day.minTempF : day.minTempC;
                const dayMax = useFahrenheit ? day.maxTempF : day.maxTempC;
                const { dayName, dateFormatted } = formatDay(day.date);

                const leftPercent = Math.max(0, ((dayMin - globalMin) / range) * 100);
                const widthPercent = Math.min(100, Math.max(15, ((dayMax - dayMin) / range) * 100));

                const itemHtml = `
                    <div class="daily-item">
                        <div class="daily-day-info">
                            <span class="daily-day-name">${dayName}</span>
                            <span class="daily-date">${dateFormatted}</span>
                        </div>
                        <div class="daily-condition-box">
                            <div class="daily-icon">${getSVGIcon(day.iconType)}</div>
                            <span class="daily-desc">${day.description}</span>
                        </div>
                        <div class="daily-temp-bar-container">
                            <span class="temp-min-text">${dayMin}°</span>
                            <div class="daily-temp-bar">
                                <div class="daily-temp-fill" style="left: ${leftPercent}%; width: ${widthPercent}%;"></div>
                            </div>
                            <span class="temp-max-text">${dayMax}°</span>
                        </div>
                    </div>
                `;
                elements.dailyForecastList.insertAdjacentHTML('beforeend', itemHtml);
            });
        }
    }

    /* --------------------------------------------------------------------------
       Canvas Weather Particle Animation System
       -------------------------------------------------------------------------- */
    function initBackgroundCanvas(themeClass) {
        if (!elements.canvas) return;

        if (!canvasCtx) {
            canvasCtx = elements.canvas.getContext('2d');
            window.addEventListener('resize', resizeCanvas);
        }

        resizeCanvas();

        if (themeClass.includes('rain')) {
            currentParticleType = 'rain';
            createRainParticles();
        } else if (themeClass.includes('snow')) {
            currentParticleType = 'snow';
            createSnowParticles();
        } else if (themeClass.includes('thunderstorm')) {
            currentParticleType = 'thunderstorm';
            createRainParticles();
        } else if (themeClass.includes('night')) {
            currentParticleType = 'stars';
            createStarParticles();
        } else {
            currentParticleType = 'clear';
            createSunParticles();
        }

        if (!animationFrameId) {
            animateParticles();
        }
    }

    function resizeCanvas() {
        if (elements.canvas) {
            elements.canvas.width = window.innerWidth;
            elements.canvas.height = window.innerHeight;
        }
    }

    function createRainParticles() {
        particles = [];
        const count = Math.floor(window.innerWidth / 12);
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * elements.canvas.width,
                y: Math.random() * elements.canvas.height,
                length: Math.random() * 20 + 10,
                speed: Math.random() * 10 + 12,
                opacity: Math.random() * 0.4 + 0.2
            });
        }
    }

    function createSnowParticles() {
        particles = [];
        const count = Math.floor(window.innerWidth / 15);
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * elements.canvas.width,
                y: Math.random() * elements.canvas.height,
                radius: Math.random() * 3 + 1,
                speedY: Math.random() * 1.5 + 0.5,
                speedX: Math.random() * 1 - 0.5,
                opacity: Math.random() * 0.7 + 0.3
            });
        }
    }

    function createStarParticles() {
        particles = [];
        const count = 60;
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * elements.canvas.width,
                y: Math.random() * (elements.canvas.height * 0.7),
                radius: Math.random() * 1.5 + 0.5,
                alpha: Math.random(),
                speed: Math.random() * 0.02 + 0.005
            });
        }
    }

    function createSunParticles() {
        particles = [];
        const count = 25;
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * elements.canvas.width,
                y: Math.random() * elements.canvas.height,
                radius: Math.random() * 40 + 20,
                alpha: Math.random() * 0.15 + 0.02,
                speedY: Math.random() * -0.3 - 0.1
            });
        }
    }

    function animateParticles() {
        if (!canvasCtx) return;

        canvasCtx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);

        if (currentParticleType === 'rain' || currentParticleType === 'thunderstorm') {
            canvasCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            canvasCtx.lineWidth = 1.5;
            canvasCtx.lineCap = 'round';

            particles.forEach(p => {
                canvasCtx.beginPath();
                canvasCtx.moveTo(p.x, p.y);
                canvasCtx.lineTo(p.x - 2, p.y + p.length);
                canvasCtx.stroke();

                p.y += p.speed;
                p.x -= 0.5;

                if (p.y > elements.canvas.height) {
                    p.y = -20;
                    p.x = Math.random() * elements.canvas.width;
                }
            });
        } else if (currentParticleType === 'snow') {
            particles.forEach(p => {
                canvasCtx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                canvasCtx.beginPath();
                canvasCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                canvasCtx.fill();

                p.y += p.speedY;
                p.x += Math.sin(p.y * 0.02) * p.speedX;

                if (p.y > elements.canvas.height) {
                    p.y = -10;
                    p.x = Math.random() * elements.canvas.width;
                }
            });
        } else if (currentParticleType === 'stars') {
            particles.forEach(p => {
                p.alpha += p.speed;
                if (p.alpha > 1 || p.alpha < 0) p.speed = -p.speed;

                canvasCtx.fillStyle = `rgba(255, 255, 255, ${Math.abs(p.alpha)})`;
                canvasCtx.beginPath();
                canvasCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                canvasCtx.fill();
            });
        } else {
            particles.forEach(p => {
                canvasCtx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
                canvasCtx.beginPath();
                canvasCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                canvasCtx.fill();

                p.y += p.speedY;
                if (p.y < -50) {
                    p.y = elements.canvas.height + 50;
                    p.x = Math.random() * elements.canvas.width;
                }
            });
        }

        animationFrameId = requestAnimationFrame(animateParticles);
    }

    /* --------------------------------------------------------------------------
       UI Loading & Error Helpers
       -------------------------------------------------------------------------- */
    function showLoading() {
        elements.loadingOverlay.classList.remove('hidden');
    }

    function hideLoading() {
        elements.loadingOverlay.classList.add('hidden');
    }

    function showError(msg) {
        elements.errorMessage.textContent = msg;
        elements.errorToast.classList.remove('hidden');

        // Auto dismiss after 6 seconds
        setTimeout(() => {
            hideError();
        }, 6000);
    }

    function hideError() {
        elements.errorToast.classList.add('hidden');
    }

    /**
     * Renders recent search history pills
     */
    function renderSearchHistory(historyList, onSelectChip) {
        if (!historyList || historyList.length === 0) {
            elements.searchHistory.classList.add('hidden');
            return;
        }

        elements.searchHistory.classList.remove('hidden');
        elements.historyList.innerHTML = '';

        historyList.forEach(city => {
            const chip = document.createElement('button');
            chip.className = 'history-chip';
            chip.type = 'button';
            chip.textContent = city;
            chip.addEventListener('click', () => onSelectChip(city));
            elements.historyList.appendChild(chip);
        });
    }

    function updateUnitButtons(unitSystem) {
        if (unitSystem === 'C') {
            elements.unitCelsiusBtn.classList.add('active');
            elements.unitCelsiusBtn.setAttribute('aria-checked', 'true');
            elements.unitFahrenheitBtn.classList.remove('active');
            elements.unitFahrenheitBtn.setAttribute('aria-checked', 'false');
        } else {
            elements.unitFahrenheitBtn.classList.add('active');
            elements.unitFahrenheitBtn.setAttribute('aria-checked', 'true');
            elements.unitCelsiusBtn.classList.remove('active');
            elements.unitCelsiusBtn.setAttribute('aria-checked', 'false');
        }
    }

    return {
        elements,
        displayWeather,
        showLoading,
        hideLoading,
        showError,
        hideError,
        renderSearchHistory,
        updateUnitButtons
    };
})();
