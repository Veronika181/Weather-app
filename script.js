// Klíč k OpenWeatherMap API. V čistě klientské aplikaci je vždy vidět v prohlížeči, proto jde jen o bezplatný klíč.
const apiKey = "39d5056705e03141a4d5b8fc6f2c539c";
let unit = "metric";

const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search-btn");
const geoBtn = document.querySelector(".geo-btn");
const unitBtn = document.querySelector(".unit-toggle");
const historyBox = document.querySelector(".history");
const loader = document.getElementById("loader");

function showLoader() { loader.style.display = "block"; }
function hideLoader() { loader.style.display = "none"; }

function setBackground(condition) {
    const body = document.body;
    body.className = "";

    const c = condition.toLowerCase();
    if (c.includes("clear")) body.classList.add("clear");
    else if (c.includes("cloud")) body.classList.add("clouds");
    else if (c.includes("rain") || c.includes("drizzle")) body.classList.add("rain");
    else if (c.includes("snow")) body.classList.add("snow");
    else if (c.includes("mist") || c.includes("fog") || c.includes("haze")) body.classList.add("mist");
    else body.classList.add("clear");
}

function addToHistory(city) {
    let history = JSON.parse(localStorage.getItem("history") || "[]");
    if (!history.includes(city)) {
        history.push(city);
        localStorage.setItem("history", JSON.stringify(history));
    }
    renderHistory();
}

function renderHistory() {
    let history = JSON.parse(localStorage.getItem("history") || "[]");
    historyBox.innerHTML = "";
    history.forEach(city => {
        const btn = document.createElement("button");
        btn.textContent = city;
        btn.onclick = () => fetchWeather(city);
        historyBox.appendChild(btn);
    });
}

function updateWeatherUI(data) {
    document.querySelector(".city").textContent = data.name;
    document.querySelector(".temp").textContent =
        Math.round(data.main.temp) + (unit === "metric" ? "°C" : "°F");
    document.querySelector(".humidity").textContent = data.main.humidity + "%";
    document.querySelector(".wind").textContent =
        data.wind.speed + (unit === "metric" ? " m/s" : " mph");

    const icon = data.weather[0].icon;
    document.querySelector(".weather-icon").src =
        `https://openweathermap.org/img/wn/${icon}@2x.png`;

    setBackground(data.weather[0].main);
    document.querySelector(".weather").style.display = "block";
    document.querySelector(".error").style.display = "none";
}

function updateForecastUI(list) {
    const forecastBox = document.querySelector(".forecast");
    forecastBox.innerHTML = "";

    const daily = list.filter(item => item.dt_txt.includes("12:00:00"));

    daily.forEach(day => {
        const div = document.createElement("div");
        div.className = "forecast-day";

        div.innerHTML = `
            <p>${new Date(day.dt_txt).toLocaleDateString("cs-CZ", { weekday: "short" })}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="${day.weather[0].description}">
            <p>${Math.round(day.main.temp)}°</p>
        `;

        forecastBox.appendChild(div);
    });
}

let tempChart = null;

function renderTemperatureChart(forecastList) {
    const canvas = document.getElementById("tempChart");
    if (!canvas || typeof Chart === "undefined") return;

    const ctx = canvas.getContext("2d");

    const daily = forecastList.filter(item => item.dt_txt.includes("12:00:00"));

    const labels = daily.map(item =>
        new Date(item.dt_txt).toLocaleDateString("cs-CZ", { weekday: "short" })
    );

    const temps = daily.map(item => Math.round(item.main.temp));

    if (tempChart) tempChart.destroy();

    tempChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Teplota",
                data: temps,
                borderColor: "#ffffff",
                backgroundColor: "rgba(255, 255, 255, 0.18)",
                fill: true,
                borderWidth: 3,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: "#ffffff"
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: "rgba(255, 255, 255, 0.85)" }
                },
                y: {
                    grid: { color: "rgba(255, 255, 255, 0.15)" },
                    ticks: {
                        color: "rgba(255, 255, 255, 0.85)",
                        precision: 0,
                        callback: value => value + (unit === "metric" ? "°C" : "°F")
                    }
                }
            }
        }
    });
}

async function fetchWeather(city) {
    if (!city) return;

    showLoader();

    try {
        const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${unit}&appid=${apiKey}`
        );
        if (!weatherRes.ok) throw new Error("Město nenalezeno");

        const weatherData = await weatherRes.json();
        updateWeatherUI(weatherData);

        const forecastRes = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=${unit}&appid=${apiKey}`
        );
        const forecastData = await forecastRes.json();

        updateForecastUI(forecastData.list);
        renderTemperatureChart(forecastData.list);

        localStorage.setItem("lastCity", city);
        localStorage.setItem("lastForecast", JSON.stringify(forecastData.list));
        addToHistory(city);

    } catch (err) {
        document.querySelector(".error").style.display = "block";
        document.querySelector(".weather").style.display = "none";
    }

    hideLoader();
}

async function fetchWeatherByCoords(lat, lon) {
    showLoader();

    const url =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${apiKey}`;
    const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${apiKey}`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Chyba při načítání počasí");
        const data = await res.json();
        updateWeatherUI(data);

        const res2 = await fetch(forecastUrl);
        const data2 = await res2.json();
        updateForecastUI(data2.list);
        renderTemperatureChart(data2.list);

        localStorage.setItem("lastCity", data.name);
        localStorage.setItem("lastForecast", JSON.stringify(data2.list));
        addToHistory(data.name);

    } catch {
        document.querySelector(".error").style.display = "block";
        document.querySelector(".weather").style.display = "none";
    }

    hideLoader();
}

searchBtn.onclick = () => fetchWeather(searchBox.value);

searchBox.onkeyup = e => {
    if (e.key === "Enter") fetchWeather(searchBox.value);
};

geoBtn.onclick = () => {
    if (!navigator.geolocation) {
        alert("Geolokace není podporována");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
        () => alert("Nepodařilo se získat polohu")
    );
};

unitBtn.onclick = () => {
    unit = unit === "metric" ? "imperial" : "metric";
    unitBtn.textContent = unit === "metric" ? "°C" : "°F";

    const lastCity = localStorage.getItem("lastCity");
    if (lastCity) fetchWeather(lastCity);
};

renderHistory();

const lastCity = localStorage.getItem("lastCity");
if (lastCity) fetchWeather(lastCity);
