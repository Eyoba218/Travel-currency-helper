const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
res.sendFile('public/index.html', { root: __dirname });
});

app.get('/api/trips', async (req, res) => {
console.log('Attempting to get all Trips');
  
const { data, error } = await supabase.from('trips').select();
if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/api/trips', async (req, res) => {
  console.log('Attempting to save Trip');

  const trip = {
    trip_name: req.body.trip_name,
    home_currency: req.body.home_currency,
    destination_currency: req.body.destination_currency,
    total_budget: req.body.total_budget,
    hotel: req.body.hotel,
    food: req.body.food,
    transportation: req.body.transportation,
    activities: req.body.activities,
    other_expenses: req.body.other_expenses
  };

  if (!trip.trip_name || !trip.home_currency || !trip.destination_currency) {
    return res.status(400).json({
      message: 'Please fill in all required trip information'
    });
  }

  const amounts = [
    trip.total_budget, trip.hotel, trip.food,
    trip.transportation, trip.activities, trip.other_expenses
  ];

  if (!amounts.every(amount => Number.isFinite(amount) && amount >= 0)) {
    return res.status(400).json({
      message: 'Please enter valid budget amounts'
    });
  }

  const { data, error } = await supabase
    .from('trips')
    .insert([trip])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your trip'
    });
  } else {
    console.log('Trip saved successfully');
    res.json(data);
  }
});
app.get('/api/exchange', async (req, res) => {
  const from = req.query.from;
  const to = req.query.to;

  if (!from || !to || !/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
    return res.status(400).json({
      message: 'Please provide valid currency codes'
    });
  }

  try {
    const url = `https://api.frankfurter.dev/v2/rate/${from.toLowerCase()}/${to.toLowerCase()}`;
    const response = await fetch(url);

    if (!response.ok) {
      return res.status(502).json({
        message: 'Unable to retrieve exchange rates'
      });
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: 'An error occurred while retrieving exchange rates'
    });
  }
});

app.get('/api/history', async (req, res) => {
  const from = req.query.from;
  const to = req.query.to;

  if (!from || !to || !/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
    return res.status(400).json({
      message: 'Please provide valid currency codes'
    });
  }

  try {
    const endDate = new Date();
const startDate = new Date();

startDate.setDate(startDate.getDate() - 30);

const start = startDate.toISOString().slice(0, 10);
const end = endDate.toISOString().slice(0, 10);

const url = `https://api.frankfurter.dev/v2/rates?from=${start}&to=${end}&base=${from}&quotes=${to}`;
    const response = await fetch(url);

    if (!response.ok) {
      return res.status(502).json({
        message: 'Unable to retrieve exchange rates'
      });
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: 'An error occurred while retrieving exchange rates'
    });
  }
});

app.get('/api/currencies', async (req, res) => {
    try {
        const response = await fetch('https://api.frankfurter.dev/v2/currencies');

        if (!response.ok) {
            return res.status(502).json({
                message: 'Unable to retrieve currencies'
            });
        }

        const data = await response.json();
        res.json(data);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: 'An error occurred while loading currencies'
        });
    }
});
app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
