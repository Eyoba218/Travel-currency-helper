# Travel Currency Helper
Live Website: https://travel-currency-helper.vercel.app
## Project Description
Our website is designed to help travelers manage their money when visiting another country. Users can convert currencies, view 30-day exchange rate trends, estimate travel expenses, create budgets, and save their trip plans.

## Main Features
- Currency conversion
- 30-day exchange rate trends
- Searchable currency dropdowns
- Travel budget calculator
- Saved trip plans

## Target Browsers
- Google Chrome
- Safari
- Microsoft Edge
- Firefox

## Technologies Used
- HTML, CSS, and JavaScript
- Node.js and Express
- Supabase
- Frankfurter API
- Chart.js
- Choices.js

## Team Members
- Eyob Tadesse
- Awad Gebre Wahid

## Developer Manual
[Developer Manual](docs/DeveloperManual.md)

Starter template: [INST377 Week 13 Sample App](https://github.com/anmoldash98/inst377-week13-sampleapp-fa26) by Anmol Dash.


### Installation

1. Install Node.js and npm.
2. Download or clone the project repository.
3. Open the project folder in VS Code.
4. Run `npm ci` to install the dependencies.

### Database Setup

This project uses Supabase to store travel budgets.

Create a table called `trips` with the following columns:

- id
- created_at
- trip_name
- home_currency
- destination_currency
- total_budget
- hotel
- food
- transportation
- activities
- other_expenses

Create a `.env` file in the main project folder with:

- SUPABASE_URL
- SUPABASE_KEY

Keep the actual credentials private and do not upload the
.env file to GitHub.

### Running the Application

1. Open the terminal in VS Code.
2. Run `npm start`.
3. Open http://localhost:3000 in your browser.

### API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/trips | Retrieves saved trips |
| POST | /api/trips | Saves a new trip |
| GET | /api/exchange?from=USD&to=EUR | Retrieves an exchange rate |
| GET | /api/history?from=USD&to=EUR | Retrieves exchange rate history |
| GET | /api/currencies | Retrieves available currencies |

### Testing

- We tested currency conversion using different currencies.
- We checked that the exchange rate chart displays historical data.
- We also calculated budgets using different expenses.
- We saved an example trip and refreshed the page.
- We checked that the saved trip was still displayed.
- Lastly, we used Insomnia to test the backend API endpoints.

#### How to Repeat the Tests

1. Start the application using `npm start`.
2. Open http://localhost:3000 in a browser.
3. Enter a budget of 2500 and expenses totaling 1900.
4. Verify that the remaining budget is 600.
5. Save the example trip and refresh the page.
6. Open Insomnia and send a GET request to
   http://localhost:3000/api/trips.
7. Check that the saved trip appears in the JSON response.
8. Test the other endpoints listed in the API Endpoints section.

### Current Limitations

- The application requires an internet connection.
- Exchange rates may differ from rates offered by banks.
- Saved trips are shared demonstration data.
- Individual user accounts are not currently supported.

### Future Improvements

- We would like to add individual user accounts.
- We also want to allow users to edit and delete saved trips.
- Finally, we would like users to be able to download their budget plans.