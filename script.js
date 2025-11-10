const apiKey = "3848289553a25de318a00d3bd89360f0"; // Replace with your OpenWeatherMap API key

const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const currentWeatherDiv = document.getElementById("current-weather");
const forecastDiv = document.getElementById("forecast");
const recentDiv = document.getElementById("recent-searches");
const weatherIconDiv = document.getElementById("weather-icon");
const unitToggle = document.getElementById("unit-toggle");

let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];
let isCelsius = true;

// 🌦️ Animated weather icons (latest working links)
function setAnimatedIcon(weather) {
    const icons = {
        Clear: "https://lottie.host/18c6b71c-2d5b-4865-9338-3cb0c1aa6d4a/qsdYIhM5eJ.json",
        Clouds: "https://lottie.host/d7a4c3b0-5b35-42dc-b387-2820f5ee0c0b/p6PYgB99J3.json",
        Rain: "https://lottie.host/d3ff918b-6632-4d86-9b1f-8e7810b0f38b/VK06Q3pM5C.json",
        Drizzle: "https://lottie.host/937732e5-4e91-4eb6-bb14-e0641b8db06f/tUB52rS2hL.json",
        Thunderstorm: "https://lottie.host/21dc6e36-640f-46db-bde0-742b02b8cc07/5s3ibAXS7S.json",
        Snow: "https://lottie.host/f41e28d5-492f-49ee-a048-260b1f3f5f5d/avpdkmROOK.json",
        Mist: "https://lottie.host/4d8e6c1f-5a20-43d0-a72b-7e6ad50dfbda/9wGrH6Wbnp.json",
        Fog: "https://lottie.host/4d8e6c1f-5a20-43d0-a72b-7e6ad50dfbda/9wGrH6Wbnp.json",
    };

    const animation = icons[weather] || icons["Clear"];
    weatherIconDiv.innerHTML = `
    <lottie-player
      src="${animation}"
      background="transparent"
      speed="1"
      style="width: 140px; height: 140px;"
      loop
      autoplay>
    </lottie-player>
  `;
}

function renderRecent() {
    recentDiv.innerHTML = "";
    recentCities.forEach((city) => {
        const btn = document.createElement("button");
        btn.textContent = city;
        btn.onclick = () => fetchWeather(city);
        recentDiv.appendChild(btn);
    });
}

function saveRecent(city) {
    if (!recentCities.includes(city)) {
        recentCities.unshift(city);
        if (recentCities.length > 5) recentCities.pop();
        localStorage.setItem("recentCities", JSON.stringify(recentCities));
        renderRecent();
    }
}

function formatTemp(kelvin) {
    return isCelsius
        ? `${(kelvin - 273.15).toFixed(1)} °C`
        : `${(((kelvin - 273.15) * 9) / 5 + 32).toFixed(1)} °F`;
}

function setBackground(weather) {
    switch (weather.toLowerCase()) {
        case "clear":
            document.body.style.background = "linear-gradient(to bottom, #fceabb, #f8b500)";
            break;
        case "clouds":
            document.body.style.background = "linear-gradient(to bottom, #d7d2cc, #304352)";
            break;
        case "rain":
        case "drizzle":
            document.body.style.background = "linear-gradient(to bottom, #4e54c8, #8f94fb)";
            break;
        case "thunderstorm":
            document.body.style.background = "linear-gradient(to bottom, #232526, #414345)";
            break;
        case "snow":
            document.body.style.background = "linear-gradient(to bottom, #e6e9f0, #eef1f5)";
            break;
        default:
            document.body.style.background = "linear-gradient(to bottom, #74ebd5, #ACB6E5)";
    }
}

async function fetchWeather(city) {
    try {
        const currentRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`
        );
        if (!currentRes.ok) throw new Error("City not found");
        const currentData = await currentRes.json();
        displayCurrentWeather(currentData);

        const { lat, lon } = currentData.coord;
        const forecastRes = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}`
        );
        if (!forecastRes.ok) throw new Error("Forecast unavailable");
        const forecastData = await forecastRes.json();

        displayForecast(forecastData);
        saveRecent(currentData.name);
    } catch (err) {
        currentWeatherDiv.innerHTML = `<p>Error: ${err.message}</p>`;
        forecastDiv.innerHTML = "";
        weatherIconDiv.innerHTML = "";
    }
}

function displayCurrentWeather(data) {
    const description = data.weather[0].main;
    const temp = data.main.temp;
    currentWeatherDiv.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p>${formatTemp(temp)} | ${description}</p>
    <p>Humidity: ${data.main.humidity}% | Wind: ${data.wind.speed} m/s</p>
  `;

    setAnimatedIcon(description);
    setBackground(description);
}

function displayForecast(data) {
    const daily = {};
    data.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        if (!daily[date]) daily[date] = [];
        daily[date].push(item);
    });

    forecastDiv.innerHTML = "";
    Object.keys(daily)
        .slice(0, 5)
        .forEach((date) => {
            const dayData = daily[date];
            const temps = dayData.map((d) => d.main.temp);
            const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
            const weather = dayData[0].weather[0].main;
            const iconCode = dayData[0].weather[0].icon;

            const card = document.createElement("div");
            card.className = "forecast-card";
            card.innerHTML = `
        <p>${new Date(date).toLocaleDateString("en-US", { weekday: "short" })}</p>
        <p>${formatTemp(avgTemp)}</p>
        <p>${weather}</p>
        <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="${weather}">
      `;
            forecastDiv.appendChild(card);
        });
}

// 🎯 Event Listeners
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
});

unitToggle.addEventListener("click", () => {
    isCelsius = !isCelsius;
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
});

renderRecent();
