/* ============================================================
   script.js  —  Dynamic Weather Dashboard
   Uses the Fetch API to call OpenWeatherMap and updates the
   DOM dynamically — no page reload required.
   ============================================================ */

/* ----------------------------------------------------------
   STEP 1 — API CONFIGURATION
   
   Sign up free at https://openweathermap.org/ → "My API Keys"
   Replace the string below with your own key.
   Free tier allows 60 calls/minute — more than enough!
---------------------------------------------------------- */
const API_KEY  = "5199dd4340bf1c143558ff3abe3da02f";           // 🔑 Paste your key here
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";


/* ----------------------------------------------------------
   STEP 2 — GRAB DOM ELEMENTS
   
   document.getElementById() returns a reference to an HTML
   element by its `id` attribute. We store these references
   so we can read/update them later without searching the DOM
   every single time.
---------------------------------------------------------- */

// Inputs & controls
const cityInput  = document.getElementById("cityInput");   // text input
const searchBtn  = document.getElementById("searchBtn");   // search button

// Feedback elements
const errorMsg   = document.getElementById("errorMsg");    // error text
const loader     = document.getElementById("loader");      // loading spinner
const weatherCard = document.getElementById("weatherCard"); // result card

// Inside the weather card
const cityNameEl    = document.getElementById("cityName");
const countryCodeEl = document.getElementById("countryCode");
const weatherIconEl = document.getElementById("weatherIcon");
const conditionEl   = document.getElementById("weatherCondition");
const tempEl        = document.getElementById("temperature");
const feelsLikeEl   = document.getElementById("feelsLike");
const humidityEl    = document.getElementById("humidity");
const windSpeedEl   = document.getElementById("windSpeed");
const visibilityEl  = document.getElementById("visibility");
const lastUpdatedEl = document.getElementById("lastUpdated");


/* ----------------------------------------------------------
   STEP 3 — ALLOW PRESSING "ENTER" IN THE INPUT FIELD
   
   We listen for the "keypress" event on the input.
   If the key pressed is "Enter", we call getWeather() just
   like clicking the Search button.
---------------------------------------------------------- */
cityInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    getWeather(); // same as clicking the button
  }
});


/* ----------------------------------------------------------
   STEP 4 — MAIN FUNCTION: getWeather()
   
   Called when the user clicks "Search" or presses Enter.
   1. Reads the city name from the input
   2. Shows a loading spinner
   3. Builds the API URL
   4. Calls fetch() to make an HTTP GET request (AJAX)
   5. Parses the JSON response
   6. Calls displayWeather() to update the UI
   7. Handles any errors gracefully
---------------------------------------------------------- */
async function getWeather() {

  // Read the city name and trim extra whitespace
  const city = cityInput.value.trim();

  // Basic validation — don't search if input is empty
  if (!city) {
    showError("Please enter a city name.");
    return;
  }

  // Reset UI state before the new request
  hideError();
  showLoader();
  hideCard();

  // Build the full API URL
  // units=metric  → temperature in Celsius
  // &q=           → the city name we're searching for
  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

  try {
    /* -------------------------------------------------------
       FETCH API CALL
       fetch() sends an HTTP GET request to the URL above.
       It returns a Promise, so we "await" the response.
       Then we call .json() to parse the response body as JSON.
    ------------------------------------------------------- */
    const response = await fetch(url);

    // If the response status is not OK (e.g. 404 city not found)
    // we throw a custom error
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`City "${city}" not found. Check the spelling and try again.`);
      } else if (response.status === 401) {
        throw new Error("Invalid API key. Please check your API_KEY in script.js.");
      } else {
        throw new Error(`Something went wrong (status ${response.status}). Try again.`);
      }
    }

    // Parse the JSON body into a JavaScript object
    const data = await response.json();

    // Pass the data object to our display function
    displayWeather(data);

  } catch (error) {
    // Catch network errors OR our custom thrown errors
    showError(error.message);
  } finally {
    // Always hide the loader when done, whether success or failure
    hideLoader();
  }
}


/* ----------------------------------------------------------
   STEP 5 — DISPLAY WEATHER DATA IN THE DOM
   
   This function receives the parsed API response object and
   uses document.getElementById references to update each
   element's text content / attributes.
   
   Sample API response structure:
   {
     name: "Mumbai",
     sys: { country: "IN" },
     weather: [{ description: "clear sky", icon: "01d" }],
     main: { temp: 32.4, feels_like: 36, humidity: 78 },
     wind: { speed: 4.5 },
     visibility: 6000
   }
---------------------------------------------------------- */
function displayWeather(data) {

  // --- Location ---
  cityNameEl.textContent    = data.name;
  countryCodeEl.textContent = data.sys.country;

  // --- Weather condition icon ---
  // OpenWeatherMap provides icon codes like "01d", "02n", etc.
  // We build the full URL to their hosted icon images.
  const iconCode = data.weather[0].icon;
  weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIconEl.alt = data.weather[0].description;

  // --- Weather condition text ---
  conditionEl.textContent = data.weather[0].description;

  // --- Temperature ---
  // Math.round() removes decimal places for cleaner display
  tempEl.textContent     = Math.round(data.main.temp);
  feelsLikeEl.textContent = Math.round(data.main.feels_like) + "°C";

  // --- Humidity ---
  humidityEl.textContent = data.main.humidity + "%";

  // --- Wind Speed ---
  // API returns m/s; we multiply by 3.6 to convert to km/h
  const windKmh = (data.wind.speed * 3.6).toFixed(1);
  windSpeedEl.textContent = windKmh + " km/h";

  // --- Visibility ---
  // API returns visibility in metres; we convert to kilometres
  const visKm = (data.visibility / 1000).toFixed(1);
  visibilityEl.textContent = visKm + " km";

  // --- Last Updated timestamp ---
  const now = new Date();
  lastUpdatedEl.textContent = "Last updated: " + now.toLocaleTimeString();

  // Finally, make the weather card visible
  showCard();
}


/* ----------------------------------------------------------
   STEP 6 — HELPER FUNCTIONS
   
   These small functions show or hide UI elements by adding/
   removing the "hidden" CSS class. This avoids repeating
   the same lines throughout the code.
---------------------------------------------------------- */

/** Show the loading spinner */
function showLoader() {
  loader.classList.remove("hidden");
}

/** Hide the loading spinner */
function hideLoader() {
  loader.classList.add("hidden");
}

/** Show the weather result card */
function showCard() {
  weatherCard.classList.remove("hidden");
}

/** Hide the weather result card */
function hideCard() {
  weatherCard.classList.add("hidden");
}

/**
 * Show an error message below the search bar.
 * @param {string} message - The text to display.
 */
function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

/** Hide the error message */
function hideError() {
  errorMsg.classList.add("hidden");
}