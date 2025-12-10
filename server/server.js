require('dotenv').config({ path: '.env.local' });
const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');
const { requireAuth } = require('./middleware/auth');

const app = express();
app.use(cors({
  origin: '*',
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Debug routes (intended for development purposes)
app.get('/debug/express', routes.test_express_connection);
app.get('/debug/db', routes.test_db_connection);

app.use(requireAuth);

// Listings routes
app.get('/listings/search', routes.filteredListingSearch);                   // Route 1
app.get('/listings/safety-score', routes.listingSafetyScore);                // Route 7
app.get('/listings/best-value', routes.bestValueListings);                   // Route 10
app.get('/listings/exceptional-efficiency', routes.exceptionalEfficiencyListings); // Route 11
app.get('/listings/map', routes.getListingsForMap);                          // Route 15
app.get('/listings/:listing_id', routes.getListingDetails);                  // Route 13

// Neighborhoods routes
app.get('/neighborhoods', routes.getNeighborhoods);                          // Route 12
app.get('/neighborhoods/pricing', routes.neighborhoodPricing);               // Route 4
app.get('/neighborhoods/safety-ranking', routes.neighborhoodSafetyRanking);  // Route 5
app.get('/neighborhoods/:id/compare', routes.neighborhoodComparison);        // Route 9

// Crimes routes
app.get('/crimes/search', routes.crimeIncidentSearch);                       // Route 2
app.get('/crimes/map', routes.getCrimesForMap);                              // Route 14

// Boroughs routes
app.get('/boroughs', routes.getBoroughs);                                    // Route 11
app.get('/boroughs/crime-stats', routes.boroughCrimeStats);                  // Route 3

// Hosts routes
app.get('/hosts/:host_id/profile', routes.hostProfile);                      // Route 6

// Investment routes
app.get('/investment/top', routes.investmentOpportunityRanking);             // Route 8

// Statistics routes
app.get('/statistics/overview', routes.getOverviewStatistics);               // Route 16

app.listen(config.server_port, () => {
  console.log(`Server running at http://${config.server_host}:${config.server_port}/`)
});

module.exports = app;
