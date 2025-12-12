const mysql = require('mysql2');
const config = require('./config.json');
const queries = require('./queries');
const { getCacheKey, getCached, setCache, hasCache } = require('./cache');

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

// ------------ Simple Routes ------------ //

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

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    borough,
    price_lower: price_lower || 0,
    price_higher: price_higher || 1000000,
    room_type: room_type || 'ENTIRE',
    accommodates_bound: accommodates_bound || 0,
    availability_bound: availability_bound || 0
  };

  const cacheKey = getCacheKey('/listings/search', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const roomType = normalizedQuery.room_type;
  const query = queries.filteredListingSearch_query(
    `'${borough}'`,
    normalizedQuery.price_lower,
    normalizedQuery.price_higher,
    `'${roomType}'`,
    normalizedQuery.accommodates_bound,
    normalizedQuery.availability_bound
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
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

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    borough_id,
    start_date: start_date || '2025-01-01',
    end_date: end_date || '2025-12-31',
    offense_level: offense_level || 'FELONY',
    crime_status: crime_status || 'COMPLETED'
  };

  const cacheKey = getCacheKey('/crimes/search', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.crimeIncidentSearch_query(
    normalizedQuery.borough_id,
    `'${normalizedQuery.start_date}'`,
    `'${normalizedQuery.end_date}'`,
    `'${normalizedQuery.offense_level}'`,
    `'${normalizedQuery.crime_status}'`
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// Route 3: GET /boroughs/crime-stats
const boroughCrimeStats = async function (req, res) {
  const { start_date, end_date } = req.query;

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    start_date: start_date || '2025-01-01',
    end_date: end_date || '2025-12-31'
  };

  const cacheKey = getCacheKey('/boroughs/crime-stats', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.boroughCrimeStats_query(
    `'${normalizedQuery.start_date}'`,
    `'${normalizedQuery.end_date}'`
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// Route 4: GET /neighborhoods/pricing
const neighborhoodPricing = async function (req, res) {
  const cacheKey = getCacheKey('/neighborhoods/pricing', {}, req.query);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.neighborhoodPricing_query();

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// Route 5: GET /neighborhoods/safety-ranking
const neighborhoodSafetyRanking = async function (req, res) {
  const { limit, order } = req.query;

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    limit: limit || 10,
    order: order || 'safest'
  };

  const cacheKey = getCacheKey('/neighborhoods/safety-ranking', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.neighborhoodSafetyRanking_query(
    normalizedQuery.limit,
    normalizedQuery.order
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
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

  const cacheKey = getCacheKey('/hosts/:host_id/profile', { host_id }, req.query);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.hostProfile_query(host_id);

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// ------------ Complex Routes ------------ //

// Route 7: GET /listings/safety-score
const listingSafetyScore = async function (req, res) {
  const { neighborhood_id, radius_miles } = req.query;

  if (!neighborhood_id) {
    res.status(400).json({ error: 'neighborhood_id parameter is required' });
    return;
  }

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    neighborhood_id,
    radius_miles: radius_miles || 0.5
  };

  const cacheKey = getCacheKey('/listings/safety-score', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.listingSafetyScore_query(
    normalizedQuery.neighborhood_id,
    normalizedQuery.radius_miles
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// Route 8: GET /investment/top
const investmentOpportunityRanking = async function (req, res) {
  const { limit, min_listings } = req.query;

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    limit: limit || 20,
    min_listings: min_listings || 5
  };

  const cacheKey = getCacheKey('/investment/top', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.investmentOpportunityRanking_query(
    normalizedQuery.limit,
    normalizedQuery.min_listings
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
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

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    start_date: start_date || '2025-01-01',
    end_date: end_date || '2025-12-31'
  };

  const cacheKey = getCacheKey('/neighborhoods/:id/compare', { id }, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.neighborhoodComparison_query(
    id,
    `'${normalizedQuery.start_date}'`,
    `'${normalizedQuery.end_date}'`
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// Route 10: GET /listings/best-value
const bestValueListings = async function (req, res) {
  const { min_availability, min_rating, limit } = req.query;

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    min_availability: min_availability || 10,
    min_rating: min_rating || 4.0,
    limit: limit || 10
  };

  const cacheKey = getCacheKey('/listings/best-value', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.bestValueListings_query(
    normalizedQuery.min_availability,
    normalizedQuery.min_rating,
    normalizedQuery.limit
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// Route 11: GET /listings/exceptional-efficiency
const exceptionalEfficiencyListings = async function (req, res) {
  const cacheKey = getCacheKey('/listings/exceptional-efficiency', {}, req.query);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.exceptionalEfficiencyListings_query();

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
}

// ------------ Helper (Simple) Routes ------------ //

// Route 13: GET /listings/:listing_id
const getListingDetails = async function (req, res) {
  const { listing_id } = req.params;

  if (!listing_id) {
    res.status(400).json({ error: 'listing_id parameter is required' });
    return;
  }

  const cacheKey = getCacheKey('/listings/:listing_id', { listing_id }, req.query);

  // Check cache first
  if (hasCache(cacheKey)) {
    const cached = getCached(cacheKey);
    // Handle 404 case (cached as null with special marker)
    if (cached === null && cache.has(cacheKey + '_404')) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    return res.status(200).json(cached);
  }

  const query = queries.getListingDetails_query(listing_id);

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else if (results.length === 0) {
      // Cache 404 responses too (mark with special key)
      setCache(cacheKey, null);
      setCache(cacheKey + '_404', true);
      res.status(404).json({ error: 'Listing not found' });
    } else {
      setCache(cacheKey, results[0]);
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

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    min_lat,
    max_lat,
    min_lng,
    max_lng,
    start_date: start_date || '2025-01-01',
    end_date: end_date || '2025-12-31',
    offense_level: offense_level || ''
  };

  const cacheKey = getCacheKey('/crimes/map', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const offenseLevel = normalizedQuery.offense_level ? `'${normalizedQuery.offense_level}'` : null;

  const query = queries.getCrimesForMap_query(
    normalizedQuery.min_lat,
    normalizedQuery.max_lat,
    normalizedQuery.min_lng,
    normalizedQuery.max_lng,
    `'${normalizedQuery.start_date}'`,
    `'${normalizedQuery.end_date}'`,
    offenseLevel
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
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

  // Normalize query params for consistent cache keys
  const normalizedQuery = {
    min_lat,
    max_lat,
    min_lng,
    max_lng,
    borough_id: borough_id || '',
    min_price: resolvedMinPrice !== null ? resolvedMinPrice : '',
    max_price: resolvedMaxPrice !== null ? resolvedMaxPrice : ''
  };

  const cacheKey = getCacheKey('/listings/map', {}, normalizedQuery);

  // Check cache first
  if (hasCache(cacheKey)) {
    return res.status(200).json(getCached(cacheKey));
  }

  const query = queries.getListingsForMap_query(
    normalizedQuery.min_lat,
    normalizedQuery.max_lat,
    normalizedQuery.min_lng,
    normalizedQuery.max_lng,
    normalizedQuery.borough_id || null,
    resolvedMinPrice,
    resolvedMaxPrice
  );

  connection.query(query, (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: 'Database query failed' });
    } else {
      setCache(cacheKey, results);
      res.status(200).json(results);
    }
  });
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
  getListingDetails,
  getCrimesForMap,
  getListingsForMap,
}
