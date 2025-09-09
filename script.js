const cityInput = document.querySelector('.city-input');
const searchBtn = document.querySelector('.search-btn');
const weatherInfoSection = document.querySelector('.weather-info');
const notFoundSection = document.querySelector('.not-found');
const searchCitySection = document.querySelector('.search-city');
const countryTxt = document.querySelector('.country-txt');
const tempTxt = document.querySelector('.temp-txt');
const conditionTxt = document.querySelector('.condition-txt');
const humidityValueTxt = document.querySelector('.humidity-value-txt');
const windValueTxt = document.querySelector('.wind-value-txt');
const weatherSummaryImg = document.querySelector('.weather-summary-img');
const currentDateTxt = document.querySelector('.current-date-txt');
const forecastItemsContainer = document.querySelector('.forecast-items-container');

const apiKey = "07d461804d18dc56e08a35a36548b7a5";

// Search
searchBtn.addEventListener("click", () => {
  if (cityInput.value.trim() !== "") {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && cityInput.value.trim() !== "") {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});

// Fetch
async function getFetchData(endpoint, city) {
  const url = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apiKey}&units=metric`;
  const res = await fetch(url);
  return res.json();
}

// Icons
function getWeatherIcon(id) {
  if (id >= 200 && id <= 232) return "thunderstorm.svg";
  if (id >= 300 && id <= 321) return "drizzle.svg";
  if (id >= 500 && id <= 531) return "rain.svg";
  if (id >= 600 && id <= 622) return "snow.svg";
  if (id >= 701 && id <= 781) return "atmosphere.svg";
  if (id === 800) return "clear.svg";
  return "clouds.svg";
}

// Date
function getCurrentDate() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Weather info
async function updateWeatherInfo(city) {
  const weatherData = await getFetchData("weather", city);
  if (weatherData.cod !== 200) {
    showDisplaySection(notFoundSection);
    return;
  }

  const {
    name: country,
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
  } = weatherData;

  countryTxt.textContent = country;
  tempTxt.textContent = `${Math.round(temp)}℃`;
  conditionTxt.textContent = main;
  humidityValueTxt.textContent = `${humidity}%`;
  windValueTxt.textContent = `${speed} m/s`;
  currentDateTxt.textContent = getCurrentDate();
  weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`;

  await updateForecastInfo(city);
  showDisplaySection(weatherInfoSection);
}

// Forecast
async function updateForecastInfo(city) {
  const forecastData = await getFetchData("forecast", city);
  const today = new Date().toISOString().split("T")[0];
  const timeTarget = "12:00:00";

  forecastItemsContainer.innerHTML = "";
  forecastData.list.forEach(f => {
    if (f.dt_txt.includes(timeTarget) && !f.dt_txt.includes(today)) {
      const date = new Date(f.dt_txt);
      const day = date.toLocaleDateString("en-GB", { weekday: "short" });
      const icon = getWeatherIcon(f.weather[0].id);
      const temp = `${Math.round(f.main.temp)}℃`;

      const item = document.createElement("div");
      item.classList.add("forecast-item");
      item.innerHTML = `
        <p>${day}</p>
        <img src="assets/weather/${icon}" class="forecast-item-img" />
        <p>${temp}</p>
      `;
      forecastItemsContainer.appendChild(item);
    }
  });
}

// Show section
function showDisplaySection(section) {
  [weatherInfoSection, searchCitySection, notFoundSection].forEach(s => {
    s.style.display = "none";
  });
  section.style.display = "flex";
}

// Default city on load
updateWeatherInfo("London");
