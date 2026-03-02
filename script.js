// DOM elements 
const countryInput = document.getElementById('country-input');
const searchButton = document.getElementById('search-btn');
const loadSpinner = document.getElementById('loading-spinner');
const countryInfo = document.getElementById('country-info');
const borderCountry = document.getElementById('bordering-countries');
const errorMessage = document.getElementById('error-message');

// Main function
async function searchCountry() {
    const countryName = countryInput.value.trim();

    if (!countryName) {
        showError("Please input the name of the country");
        return;
    }

    clearResults();
    showLoading(true);
    hideError();

    try {
        const response = await fetch(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`
        );

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Country cannot be found");
            } else {
                throw new Error("Country data cannot be fetched");
            }
        }

        const data = await response.json();
        const country = data[0];

        displayCountryInfo(country);

        // Fetch bordering countries
        if (country.borders && country.borders.length > 0) {
            const borderResponse = await fetch(
                `https://restcountries.com/v3.1/alpha?codes=${country.borders.join(",")}`
            );

            if (!borderResponse.ok) {
                throw new Error("Failed to fetch bordering countries");
            }

            const borderCountries = await borderResponse.json();
            displayBorderCountries(borderCountries);
        } else {
            displayNoBorderMessage();
        }

    } catch (error) {
        showError(error.message);
        // errorMessage.classList.remove('hidden');
    } finally {
        showLoading(false);
        
        

    }
}

// Display country info
function displayCountryInfo(country) {
    countryInfo.innerHTML = `
        <h2>${country.name.common}</h2>
        <img src="${country.flags.svg}" width="150">
        <p><strong>Capital:</strong> ${country.capital?.[0] || "N/A"}</p>
        <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
        <p><strong>Region:</strong> ${country.region}</p>
        <p><strong>Subregion:</strong> ${country.subregion || "N/A"}</p>
    `;
}

// Display bordering countries
function displayBorderCountries(borders) {
    borderCountry.innerHTML = "<h3>Bordering Countries:</h3>";

    borders.forEach(border => {
        const btn = document.createElement("button");
        btn.textContent = border.name.common;
        btn.addEventListener("click", () => {
            countryInput.value = border.name.common;
            searchCountry();
        });
        borderCountry.appendChild(btn);
    });
}

// No borders message
function displayNoBorderMessage() {
    borderCountry.innerHTML = "<p>No bordering countries.</p>";
}

// Helper functions
function showLoading(show) {
    loadSpinner.style.display = show ? "block" : "none";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}

function hideError() {
    errorMessage.style.display = "none";
}

function clearResults() {
    countryInfo.innerHTML = "";
    borderCountry.innerHTML = "";
}

// Event listeners
searchButton.addEventListener("click", searchCountry);

countryInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        searchCountry();
    }
});