// ---- Configuration ----
// Your WeatherAPI.com key. Get a free one at https://www.weatherapi.com/
const API_KEY = "dc60f2c9cc9940ddb38170859263108";
const BASE_URL = "https://api.weatherapi.com/v1/current.json";

// ---- Elements ----
const form = document.getElementById("searchForm");
const input = document.getElementById("location");
const searchBtn = document.getElementById("searchBtn");
const statusArea = document.getElementById("statusArea");
const result = document.getElementById("result");

const placeName = document.getElementById("placeName");
const placeMeta = document.getElementById("placeMeta");
const condIcon = document.getElementById("condIcon");
const tempValue = document.getElementById("tempValue");
const condText = document.getElementById("condText");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const uv = document.getElementById("uv");
const aqi = document.getElementById("aqi");
const updated = document.getElementById("updated");

// ---- Helpers ----
function showStatus(message, kind) {
  statusArea.textContent = message;
  statusArea.className = "status" + (kind ? ` status--${kind}` : "");
  statusArea.hidden = false;
}

function hideStatus() {
  statusArea.hidden = true;
  statusArea.textContent = "";
}

function describeAQI(aqiData) {
  if (!aqiData) return "Not available";
  const index = aqiData["us-epa-index"];
  const labels = {
    1: "Good",
    2: "Moderate",
    3: "Unhealthy for sensitive groups",
    4: "Unhealthy",
    5: "Very unhealthy",
    6: "Hazardous",
  };
  return labels[index] || "Not available";
}

function renderWeather(data) {
  const location = data.location;
  const current = data.current;

  placeName.textContent = `${location.name}, ${location.country}`;
  placeMeta.textContent = location.region
    ? `${location.region} · Local time ${location.localtime.split(" ")[1]}`
    : `Local time ${location.localtime.split(" ")[1]}`;

  condIcon.src = current.condition.icon.startsWith("//")
    ? `https:${current.condition.icon}`
    : current.condition.icon;
  condIcon.alt = current.condition.text;

  tempValue.textContent = Math.round(current.temp_c);
  condText.textContent = current.condition.text;

  feelsLike.textContent = `${Math.round(current.feelslike_c)}°C`;
  humidity.textContent = `${current.humidity}%`;
  wind.textContent = `${current.wind_kph} kph, ${current.wind_dir}`;
  uv.textContent = current.uv;
  aqi.textContent = describeAQI(current.air_quality);
  updated.textContent = current.last_updated;

  result.hidden = false;
}

async function fetchWeather(location) {
  const url = `${BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(location)}&aqi=yes`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    const message = data && data.error && data.error.message
      ? data.error.message
      : "Something went wrong while fetching the weather.";
    throw new Error(message);
  }

  return data;
}

// ---- Event handling ----
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const location = input.value.trim();
  if (!location) return;

  result.hidden = true;
  searchBtn.disabled = true;
  showStatus("Checking the sky…", "loading");

  try {
    const data = await fetchWeather(location);
    hideStatus();
    renderWeather(data);
  } catch (err) {
    result.hidden = true;
    showStatus(err.message || "Couldn't find that location. Try another spelling.", "error");
  } finally {
    searchBtn.disabled = false;
  }
});