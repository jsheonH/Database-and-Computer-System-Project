const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

const app = express();
app.use(cors({
  origin: '*',
}));

// Debug routes (intended for development purposes)
app.get('/debug/express', routes.test_express_connection);
app.get('/debug/db', routes.test_db_connection);

// Listings routes
app.get('/listings/search', routes.filteredListingSearch);                   // Route 1
app.get('/listings/safety-score', routes.listingSafetyScore);                // Route 7, complex
app.get('/listings/best-value', routes.bestValueListings);                   // Route 10, complex

// Neighborhoods routes
app.get('/neighborhoods/pricing', routes.neighborhoodPricing);               // Route 4
app.get('/neighborhoods/safety-ranking', routes.neighborhoodSafetyRanking);  // Route 5
app.get('/neighborhoods/:id/compare', routes.neighborhoodComparison);        // Route 9, complex

// Crimes routes
app.get('/crimes/search', routes.crimeIncidentSearch);                       // Route 2

// Boroughs routes
app.get('/boroughs/crime-stats', routes.boroughCrimeStats);                  // Route 3

// Hosts routes
app.get('/hosts/:host_id/profile', routes.hostProfile);                     // Route 6

// Investment routes
app.get('/investment/top', routes.investmentOpportunityRanking);            // Route 8, complex

app.listen(config.server_port, () => {
  console.log(`Server running at http://${config.server_host}:${config.server_port}/`)
});

module.exports = app;
