const API_KEY = "818575f06d54c417a8ad9be91e8460a9";

document.getElementById("weatherBtn").addEventListener("click", () => {
    const city = document.getElementById("cityInput").value.trim();
    if (!city) return;

    getCurrentWeather(city);
    getForecast(city);
});

function getCurrentWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;

    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.onload = function () {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            console.log("Otrzymano dane aktualnej pogody:", data); 
            displayCurrentWeather(data);
        } else {
            console.error("Błąd przy pobieraniu aktualnej pogody:", xhr.status, xhr.statusText);
        }
    };
    xhr.onerror = function () {
        console.error("Błąd sieci przy pobieraniu aktualnej pogody");
    };
    xhr.send();
}


function displayCurrentWeather(data) {
    const div = document.getElementById("currentWeather");
    div.hidden = false;  
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    div.innerHTML = `
        <h2>Aktualna pogoda</h2>
        <p>${data.name}</p>
        <div class="current-temp">
            ${Math.round(data.main.temp)}<span>°C</span>
            <img src="${iconUrl}" alt="ikona pogody">
        </div>
        <p class="current-desc">${data.weather[0].description}</p>
    `;
}


function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;

    fetch(url)
        .then(res => {
            console.log("Odpowiedź serwera (status):", res.status); 
            return res.json();
        })
        .then(data => {
            console.log("Otrzymano dane prognozy:", data); 
            displayForecast(data);
        })
        .catch(err => {
            console.error("Błąd przy pobieraniu prognozy:", err);
        });
}


function displayForecast(data) {
    const div = document.getElementById("forecast");
    div.hidden = false;  
    div.innerHTML = `<h2>Prognoza 5-dniowa</h2>`;

    const days = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'numeric' });
        if (!days[day]) days[day] = [];
        days[day].push(item);
    });

    for (const [day, items] of Object.entries(days)) {
        const dayDiv = document.createElement("div");
        dayDiv.classList.add("forecast-day");

        const dayHeader = document.createElement("h3");
        dayHeader.textContent = day;
        dayDiv.appendChild(dayHeader);

        const forecastContainer = document.createElement("div");
        forecastContainer.classList.add("forecast-container");

        items.forEach(item => {
            const date = new Date(item.dt * 1000);
            const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`;

            const card = document.createElement("div");
            card.classList.add("forecast-card");
            card.innerHTML = `
                <p class="forecast-time">${date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                <img src="${iconUrl}" alt="ikona pogody">
                <p class="forecast-temp">${item.main.temp} °C</p>
                <p class="forecast-desc">${item.weather[0].description}</p>
            `;
            forecastContainer.appendChild(card);
        });

        dayDiv.appendChild(forecastContainer);
        div.appendChild(dayDiv);
    }
}