const mysql = require('mysql2');
const config = require('./config.json');
const queries = require('./queries');

// Create MySQL connection using database credentials provided in config.json
// Do not edit. If the connection fails, make sure to check that config.json is filled out correctly
const connection = mysql.createPool({
  host: config.rds_host,
  user: config.rds_user,
  password: config.rds_password,
  port: config.rds_port,
  database: config.rds_db,
  ssl: {
    rejectUnauthorized: false,
  },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

connection.getConnection((err) => {
  if (err) {
    console.log(err);
  }
});

/******************
 *     ROUTES     *
 ******************/
// TODO : Verify all query parameters are of correct type / value / enum (only defaults are implemented)


// Route 0.1: GET /debug/express
const test_express_connection = async function (req, res) {
  res.status(200).json({
    message: 'Express server connection test successful'
  });
}

// Route 0.2: GET /debug/db
// Returns a random row from the 'listings' table
const test_db_connection = async function (req, res) {
  const startTime = Date.now();

  // Total # of rows in the 'listings' table
  connection.query(`
    SELECT COUNT(*) as total
    FROM listings
  `, (err, countResults) => {
    if (err) {
      console.log(err);
      res.json({});
      return;
    }

    const totalRows = countResults[0].total;
    const randomOffset = Math.floor(Math.random() * totalRows);

    // Fetch a random row using OFFSET
    // (More efficient than ORDER BY RAND())
    connection.query(`
      SELECT *
      FROM listings
      LIMIT 1 OFFSET ?
    `, [randomOffset], (err, results) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        const queryTime = Date.now() - startTime;
        res.status(200).json({
          message: 'MySQL database connection test successful',
          data: results[0],
          queryTime: `${queryTime}ms` // NOT the same as time the DB takes to execute the query
        });
      }
    });
  });
}

// Route 1: GET /listings/search
const filteredListingSearch = async function (req, res) {
  const { borough, price_lower, price_higher, room_type, accommodates_bound, availability_bound } = req.query;

  if (!borough) {
    res.status(400).json({ error: 'borough parameter is required' });
    return;
  }

  const roomType = room_type || 'ENTIRE';
  const query = queries.filteredListingSearch_query(
    `'${borough}'`,
    price_lower || 0,
    price_higher || 1000000,
    `'${roomType}'`,
    accommodates_bound || 0,
    availability_bound || 0
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 2: GET /crimes/search
const crimeIncidentSearch = async function (req, res) {
  const { borough_id, start_date, end_date, offense_level, crime_status } = req.query;

  if (!borough_id) {
    res.status(400).json({ error: 'borough_id parameter is required' });
    return;
  }

  const startDate = start_date || '2025-01-01';
  const endDate = end_date || '2025-12-31';
  const offenseLevel = offense_level || 'FELONY';
  const crimeStatus = crime_status || 'COMPLETED';

  const query = queries.crimeIncidentSearch_query(
    borough_id,
    `'${startDate}'`,
    `'${endDate}'`,
    `'${offenseLevel}'`,
    `'${crimeStatus}'`
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 3: GET /boroughs/crime-stats
const boroughCrimeStats = async function (req, res) {
  const { start_date, end_date } = req.query;

  const startDate = start_date || '2025-01-01';
  const endDate = end_date || '2025-12-31';

  const query = queries.boroughCrimeStats_query(
    `'${startDate}'`,
    `'${endDate}'`
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 4: GET /neighborhoods/pricing
const neighborhoodPricing = async function (req, res) {
  const query = queries.neighborhoodPricing_query();

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 5: GET /neighborhoods/safety-ranking
const neighborhoodSafetyRanking = async function (req, res) {
  const { limit, order } = req.query;

  const query = queries.neighborhoodSafetyRanking_query(
    limit || 10,
    order || 'safest'
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
};


// Route 6: GET /hosts/:host_id/profile
const hostProfile = async function (req, res) {
  const { host_id } = req.params;

  if (!host_id) {
    res.status(400).json({ error: 'host_id parameter is required' });
    return;
  }

  const query = queries.hostProfile_query(host_id);

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 7: GET /listings/safety-score
const listingSafetyScore = async function (req, res) {
  const { neighborhood_id, radius_miles } = req.query;

  if (!neighborhood_id) {
    res.status(400).json({ error: 'neighborhood_id parameter is required' });
    return;
  }

  const query = queries.listingSafetyScore_query(
    neighborhood_id,
    radius_miles || 0.5
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 8: GET /investment/top
const investmentOpportunityRanking = async function (req, res) {
  const { limit, min_listings } = req.query;

  const query = queries.investmentOpportunityRanking_query(
    limit || 20,
    min_listings || 5
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 9: GET /neighborhoods/:id/compare
const neighborhoodComparison = async function (req, res) {
  const { id } = req.params;
  const { start_date, end_date } = req.query;

  if (!id) {
    res.status(400).json({ error: 'neighborhood id parameter is required' });
    return;
  }

  const startDate = start_date || '2025-01-01';
  const endDate = end_date || '2025-12-31';

  const query = queries.neighborhoodComparison_query(
    id,
    `'${startDate}'`,
    `'${endDate}'`
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 10: GET /listings/best-value
const bestValueListings = async function (req, res) {
  const { min_availability, min_rating, limit } = req.query;

  const query = queries.bestValueListings_query(
    min_availability || 10,
    min_rating || 4.0,
    limit || 10
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 11: GET /listings/exceptional-efficiency
const exceptionalEfficiencyListings = async function (req, res) {
  const query = queries.exceptionalEfficiencyListings_query();

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// TODO implement queries for routes 12-16

// Route 11: GET /boroughs
const getBoroughs = async function (req, res) {
  res.status(501).json({ error: 'Not implemented yet' });
}

// Route 12: GET /neighborhoods
const getNeighborhoods = async function (req, res) {
  res.status(501).json({ error: 'Not implemented yet' });
}

// Route 13: GET /listings/:listing_id
const getListingDetails = async function (req, res) {
  const { listing_id } = req.params;

  if (!listing_id) {
    res.status(400).json({ error: 'listing_id parameter is required' });
    return;
  }

  const query = queries.getListingDetails_query(listing_id);

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else if (results.length === 0) {
      res.status(404).json({ error: 'Listing not found' });
    } else {
      res.status(200).json(results[0]);
    }
  });
}

// Route 14: GET /crimes/map
const getCrimesForMap = async function (req, res) {
  const { min_lat, max_lat, min_lng, max_lng, start_date, end_date, offense_level } = req.query;

  if ([min_lat, max_lat, min_lng, max_lng].some((coord) => coord === undefined)) {
    res.status(400).json({ error: 'min_lat, max_lat, min_lng, and max_lng parameters are required' });
    return;
  }

  const startDate = start_date || '2025-01-01';
  const endDate = end_date || '2025-12-31';
  const offenseLevel = offense_level ? `'${offense_level}'` : null;

  const query = queries.getCrimesForMap_query(
    min_lat,
    max_lat,
    min_lng,
    max_lng,
    `'${startDate}'`,
    `'${endDate}'`,
    offenseLevel
  );

  connection.query(query, (err, results) => {
    if (err) {1
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 15: GET /listings/map
const getListingsForMap = async function (req, res) {
  const { min_lat, max_lat, min_lng, max_lng, borough_id, min_price, max_price } = req.query;

  if ([min_lat, max_lat, min_lng, max_lng].some((coord) => coord === undefined)) {
    res.status(400).json({ error: 'min_lat, max_lat, min_lng, and max_lng parameters are required' });
    return;
  }

  const hasMinPrice = min_price !== undefined && min_price !== '';
  const hasMaxPrice = max_price !== undefined && max_price !== '';

  const resolvedMinPrice = hasMinPrice ? min_price : hasMaxPrice ? 0 : null;
  const resolvedMaxPrice = hasMaxPrice ? max_price : null;

  const query = queries.getListingsForMap_query(
    min_lat,
    max_lat,
    min_lng,
    max_lng,
    borough_id || null,
    resolvedMinPrice,
    resolvedMaxPrice
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      res.status(200).json(results);
    }
  });
}

// Route 16: GET /statistics/overview
const getOverviewStatistics = async function (req, res) {
  res.status(501).json({ error: 'Not implemented yet' });
}

module.exports = {
  test_express_connection,
  test_db_connection,
  filteredListingSearch,
  crimeIncidentSearch,
  boroughCrimeStats,
  neighborhoodPricing,
  neighborhoodSafetyRanking,
  hostProfile,
  listingSafetyScore,
  investmentOpportunityRanking,
  neighborhoodComparison,
  bestValueListings,
  exceptionalEfficiencyListings,
  getBoroughs,
  getNeighborhoods,
  getListingDetails,
  getCrimesForMap,
  getListingsForMap,
  getOverviewStatistics
}
