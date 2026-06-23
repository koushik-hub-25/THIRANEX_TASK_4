const API_KEY = "9012526579e826ad1b2f1acc96024411";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherContainer = document.getElementById("weatherContainer");
const themeToggle = document.getElementById("themeToggle");
const historyDiv = document.getElementById("history");
const datetime = document.getElementById("datetime");

let darkMode = localStorage.getItem("darkMode") === "true";

let history = JSON.parse(localStorage.getItem("history")) || [];

/* =====================
   LIVE DATE TIME
===================== */

function updateTime(){
    datetime.textContent = new Date().toLocaleString();
}
setInterval(updateTime,1000);
updateTime();

/* =====================
   DARK MODE
===================== */

function applyDarkMode(){
    document.body.classList.toggle("dark-mode", darkMode);
    themeToggle.textContent = darkMode ? "☀ Light Mode" : "🌙 Dark Mode";
}

themeToggle.addEventListener("click",()=>{
    darkMode = !darkMode;
    localStorage.setItem("darkMode",darkMode);
    applyDarkMode();
});

applyDarkMode();

/* =====================
   WEATHER THEME SYSTEM
===================== */

function applyTheme(main, hour){

    document.body.classList.remove(
        "theme-sunny","theme-rain","theme-clouds",
        "theme-snow","theme-thunder","theme-mist",
        "theme-wind","theme-evening"
    );

    let theme = "theme-clouds";

    switch(main){

        case "Clear":
            theme = "theme-sunny";
            break;

        case "Rain":
        case "Drizzle":
            theme = "theme-rain";
            break;

        case "Clouds":
            theme = "theme-clouds";
            break;

        case "Snow":
            theme = "theme-snow";
            break;

        case "Thunderstorm":
            theme = "theme-thunder";
            break;

        case "Mist":
        case "Haze":
        case "Fog":
            theme = "theme-mist";
            break;
    }

    if(hour >= 17 && hour <= 20){
        theme = "theme-evening";
    }

    document.body.classList.add(theme);
}

/* =====================
   HISTORY
===================== */

function saveHistory(city){

    history = history.filter(c =>
        c.toLowerCase() !== city.toLowerCase()
    );

    history.unshift(city);

    history = history.slice(0,5);

    localStorage.setItem("history",JSON.stringify(history));

    renderHistory();
}

function renderHistory(){

    historyDiv.innerHTML = "";

    history.forEach(city => {

        const btn = document.createElement("button");
        btn.textContent = city;
        btn.className = "history-btn";

        btn.onclick = ()=>{
            cityInput.value = city;
            getWeather();
        };

        historyDiv.appendChild(btn);
    });
}

/* =====================
   WEATHER FETCH
===================== */

async function getWeather(){

    const city = cityInput.value.trim();

    if(!city){
        weatherContainer.innerHTML = `<p class="error">Enter city</p>`;
        return;
    }

    weatherContainer.innerHTML = `<div class="loader"></div>`;

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

    try{

        const res = await fetch(url);

        if(!res.ok){
            throw new Error("City not found");
        }

        const data = await res.json();

        const hour = new Date().getHours();

        const iconUrl =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

        applyTheme(data.weather[0].main,hour);

        saveHistory(city);

        weatherContainer.innerHTML = `
            <div class="weather-card">

                <img src="${iconUrl}">

                <h2>${data.name}, ${data.sys.country}</h2>

                <p>${data.weather[0].description}</p>

                <p>🌡 ${data.main.temp}°C</p>
                <p>💧 ${data.main.humidity}%</p>
                <p>💨 ${data.wind.speed} m/s</p>

            </div>
        `;

    }catch(err){
        weatherContainer.innerHTML = `<p class="error">${err.message}</p>`;
    }
}

/* =====================
   EVENTS
===================== */

searchBtn.addEventListener("click",getWeather);

cityInput.addEventListener("keypress",(e)=>{
    if(e.key === "Enter") getWeather();
});

renderHistory();