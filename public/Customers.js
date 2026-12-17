// Currency converter
async function convertCurrency(event) {
    event.preventDefault();

    const amount = Number(document.getElementById('amount').value);
    const from = document.getElementById('fromCurrency').value.trim().toUpperCase();
    const to = document.getElementById('toCurrency').value.trim().toUpperCase();
    const result = document.getElementById('conversionResult');

    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
        result.textContent = 'Please enter valid currency codes.';
        return;
    }

    if (from === to) {
        result.textContent = `${amount.toFixed(2)} ${from} = ${amount.toFixed(2)} ${to}`;
        return;
    }

    result.textContent = 'Getting exchange rate...';

    try {
        const response = await fetch(`/api/exchange?from=${from}&to=${to}`);
        const data = await response.json();

        if (!response.ok) {
            result.textContent = 'Unable to convert currency. Check your currency codes.';
            return;
        }

        const rate = data.rate;
        const convertedAmount = amount * rate;

        result.textContent = `${amount.toFixed(2)} ${from} = ${convertedAmount.toFixed(2)} ${to}. Rate date: ${data.date}`;

    } catch (error) {
        console.log(error);
        result.textContent = 'Something went wrong. Please try again.';
    }
}


// Collect information from the budget form
function getTripData() {
    return {
        trip_name: document.getElementById('trip_name').value.trim(),
        home_currency: document.getElementById('home_currency').value.trim().toUpperCase(),
        destination_currency: document.getElementById('destination_currency').value.trim().toUpperCase(),
        total_budget: Number(document.getElementById('total_budget').value),
        hotel: Number(document.getElementById('hotel').value),
        food: Number(document.getElementById('food').value),
        transportation: Number(document.getElementById('transportation').value),
        activities: Number(document.getElementById('activities').value),
        other_expenses: Number(document.getElementById('other_expenses').value)
    };
}


// Add up all travel expenses
function totalExpenses(trip) {
    return Number(trip.hotel) +
        Number(trip.food) +
        Number(trip.transportation) +
        Number(trip.activities) +
        Number(trip.other_expenses);
}


// Calculate the remaining budget
function calculateBudget() {
    const form = document.getElementById('budgetForm');

    if (!form.reportValidity()) {
        return;
    }

    const trip = getTripData();
    const expenses = totalExpenses(trip);
    const remaining = trip.total_budget - expenses;
    const result = document.getElementById('budgetResult');

    let message = '';

    if (remaining >= 0) {
        message = `You have ${remaining.toFixed(2)} ${trip.home_currency} left in your budget.`;
    } else {
        message = `You are ${Math.abs(remaining).toFixed(2)} ${trip.home_currency} over your budget.`;
    }

    result.textContent = `Total expenses: ${expenses.toFixed(2)} ${trip.home_currency}. ${message}`;
}


// Save the trip to Supabase
async function saveTrip(event) {
    event.preventDefault();

    const trip = getTripData();
    const result = document.getElementById('budgetResult');
    const saveButton = document.querySelector('#budgetForm button[type="submit"]');

    if (!trip.trip_name ||
        !/^[A-Z]{3}$/.test(trip.home_currency) ||
        !/^[A-Z]{3}$/.test(trip.destination_currency)) {
        result.textContent = 'Please enter a trip name and valid currency codes.';
        return;
    }

    saveButton.disabled = true;

    try {
        const response = await fetch('/api/trips', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(trip)
        });

        const data = await response.json();

        if (!response.ok) {
            result.textContent = data.message || 'Unable to save trip.';
            return;
        }

        result.textContent = 'Your trip has been saved successfully!';

        await loadTrips();

    } catch (error) {
        console.log(error);
        result.textContent = 'Unable to save your trip. Please try again.';
    } finally {
        saveButton.disabled = false;
    }
}


// Display saved trips
async function loadTrips() {
    const tripList = document.getElementById('tripList');

    try {
        const response = await fetch('/api/trips');
        const trips = await response.json();

        if (!response.ok) {
            tripList.textContent = 'Unable to load saved trips.';
            return;
        }

        tripList.textContent = '';

        if (trips.length === 0) {
            tripList.textContent = 'No saved trips yet.';
            return;
        }

        trips.forEach((trip) => {
            const expenses = totalExpenses(trip);
            const remaining = Number(trip.total_budget) - expenses;

            const card = document.createElement('div');
            card.className = 'trip-card';

            const name = document.createElement('h3');
            name.textContent = trip.trip_name;

            const currencies = document.createElement('p');
            currencies.textContent = `${trip.home_currency} to ${trip.destination_currency}`;

            const budget = document.createElement('p');
            budget.textContent = `Total budget: ${Number(trip.total_budget).toFixed(2)} ${trip.home_currency}`;

            const spent = document.createElement('p');
            spent.textContent = `Estimated expenses: ${expenses.toFixed(2)} ${trip.home_currency}`;

            const balance = document.createElement('p');
            balance.textContent = `Remaining budget: ${remaining.toFixed(2)} ${trip.home_currency}`;

            if (remaining < 0) {
                balance.style.color = 'darkred';
            } else {
                balance.style.color = '#147d78';
            }

            card.appendChild(name);
            card.appendChild(currencies);
            card.appendChild(budget);
            card.appendChild(spent);
            card.appendChild(balance);

            tripList.appendChild(card);
        });

    } catch (error) {
        console.log(error);
        tripList.textContent = 'Something went wrong while loading trips.';
    }
}


// Connect the forms and buttons
document.getElementById('converterForm').addEventListener('submit', convertCurrency);

document.getElementById('calculateBudget').addEventListener('click', calculateBudget);

document.getElementById('budgetForm').addEventListener('submit', saveTrip);

window.onload = loadTrips;

let trendChart;

async function showExchangeHistory() {
    const from = document.getElementById('fromCurrency').value.trim().toUpperCase();
    const to = document.getElementById('toCurrency').value.trim().toUpperCase();
    const message = document.getElementById('historyMessage');
    const button = document.getElementById('showHistory');

    if (trendChart) {
        trendChart.destroy();
        trendChart = null;
    }

    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || from === to) {
        message.textContent = 'Please select two different valid currencies.';
        return;
    }

    button.disabled = true;
    message.textContent = 'Loading exchange rates...';

    try {
        const response = await fetch(`/api/history?from=${from}&to=${to}`);

        if (!response.ok) {
            throw new Error('Unable to load exchange rates');
        }

        const data = await response.json();

        if (data.length === 0) {
            message.textContent = 'No historical rates available.';
            return;
        }

        const dates = data.map(item => item.date);
        const rates = data.map(item => item.rate);

        trendChart = new Chart(document.getElementById('exchangeChart'), {
            type: 'line',
            data: {
                labels: dates,
                datasets: [{
                    label: `${from} to ${to}`,
                    data: rates,
                    borderColor: '#147d78',
                    backgroundColor: '#147d78',
                    tension: 0.2
                }]
            },
            options: {
                responsive: true
            }
        });

        message.textContent = `Exchange rate history: ${from} to ${to}`;

    } catch (error) {
        message.textContent = 'Unable to display exchange rate history.';
        console.log(error);
    } finally {
        button.disabled = false;
    }
}

document.getElementById('showHistory').addEventListener('click', showExchangeHistory);

async function loadCurrencies() {
    const fields = [
        'fromCurrency',
        'toCurrency',
        'home_currency',
        'destination_currency'
    ];

    try {
        const response = await fetch('/api/currencies');

        if (!response.ok) {
            throw new Error('Unable to load currencies');
        }

        const data = await response.json();

        const currencies = data.filter(currency =>
            currency.type === 'currency' &&
            /^[A-Z]{3}$/.test(currency.iso_code)
        );

        fields.forEach(id => {
            const select = document.getElementById(id);
            const selectedCurrency = select.value;

            select.innerHTML = '';

            currencies.forEach(currency => {
                const option = document.createElement('option');
                option.value = currency.iso_code;
                option.textContent = `${currency.iso_code} - ${currency.name}`;
                select.appendChild(option);
            });

            select.value = selectedCurrency;
        });

    } catch (error) {
        console.log(error);
        document.getElementById('conversionResult').textContent =
            'Unable to load the full currency list. Using default currencies.';
    }

    if (typeof Choices === 'function') {
        fields.forEach(id => {
            new Choices(document.getElementById(id), {
                searchEnabled: true,
                shouldSort: false,
                itemSelectText: '',
                allowHTML: false
            });
        });
    }
}

loadCurrencies();