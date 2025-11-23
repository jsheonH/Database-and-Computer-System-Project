const mysql = require('mysql2');
const config = require('./config.json')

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

// Route 1: GET /debug/express
const test_express_connection = async function (req, res) {
  res.status(200).json({
    message: 'Express server connection test successful'
  });
}

// Route 2: GET /debug/db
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

module.exports = {
  test_express_connection,
  test_db_connection
}
