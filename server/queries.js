// Helper file containing our SQL queries
// They are abstracted into functions to allow for paramters to be easily passed in
// Each function simply returns the query string

// Route 1: GET /listings/search
const filteredListingSearch_query = (
    borough,
    price_lower,
    price_higher,
    room_type,
    accommodates_bound,
    availability_bound
) => {
    return `
    SELECT l.id,
        l.name,
        l.estimated_price as price,
        l.room_type,
        l.accommodates,
        l.bedrooms,
        l.beds,
        l.availability_365,
        l.neighborhood_id,
        n.name AS neighborhood_name,
        b.name AS borough_name,
        l.latitude,
        l.longitude,
        lrs.rating,
        lrs.number_of_reviews
    FROM listings l
            JOIN neighborhoods n ON l.neighborhood_id = n.id
            JOIN boroughs b ON n.borough_id = b.id
            LEFT JOIN listing_review_summary lrs ON l.id = lrs.listing_id
    WHERE b.name = ${borough}
    AND l.estimated_price >= ${price_lower}
    AND l.estimated_price <= ${price_higher}
    AND l.room_type = ${room_type}
    AND l.accommodates >= ${accommodates_bound}
    AND l.availability_365 >= ${availability_bound}
    ORDER BY l.estimated_price ASC;
    `;
}

// Route 2: GET /crimes/search
const crimeIncidentSearch_query = (
    borough_id,
    start_date,
    end_date,
    offense_level,
    crime_status,
) => {
    return `
    SELECT
        ci.id,
        ci.complaint_number,
        ci.complaint_date,
        ci.status,
        ci.latitude,
        ci.longitude,
        o.description AS offense_description,
        o.category AS offense_category,
        o.level AS offense_level,
        b.name AS borough_name,
        n.name AS neighborhood_name
    FROM
        crime_incidents ci
        INNER JOIN offenses o ON ci.offense_id = o.id
        LEFT JOIN neighborhoods n ON ci.neighborhood_id = n.id
        LEFT JOIN boroughs b ON n.borough_id = b.id
    WHERE
        b.id = ${borough_id}
        AND ci.complaint_date >= ${start_date}
        AND ci.complaint_date <= ${end_date}
        AND o.level = ${offense_level}
        AND ci.status = ${crime_status}
        AND ci.latitude IS NOT NULL
        AND ci.longitude IS NOT NULL
    ORDER BY
        ci.complaint_date DESC,
        ci.id;
    `;
}

// Route 3: GET /boroughs/crime-stats
const boroughCrimeStats_query = (start_date, end_date) => {
  return `
    SELECT
      b.name AS borough,

      COUNT(ci.id) AS total_crimes,

      SUM(o.level = 'FELONY') AS felony_count,
      SUM(o.level = 'MISDEMEANOR') AS misdemeanor_count,
      SUM(o.level = 'VIOLATION') AS violation_count

    FROM crime_incidents ci
    JOIN neighborhoods n ON ci.neighborhood_id = n.id
    JOIN boroughs b ON n.borough_id = b.id
    JOIN offenses o ON ci.offense_id = o.id

    WHERE ci.complaint_date >= ${start_date}
      AND ci.complaint_date <= ${end_date}

    GROUP BY b.name

    ORDER BY total_crimes DESC;
  `;
};

// Route 4: GET /neighborhoods/pricing
const neighborhoodPricing_query = () => {
    return `
    SELECT n.id,
      n.name                            AS neighborhood_name,
      b.name                            AS borough_name,
      COUNT(l.id)                       AS total_listings,
      ROUND(AVG(l.estimated_price), 2)  AS avg_price,
      ROUND(MIN(l.estimated_price), 2)  AS min_price,
      ROUND(MAX(l.estimated_price), 2)  AS max_price,
      ROUND(AVG(l.availability_365), 1) AS avg_availability,
      ROUND(AVG(lrs.rating), 2)         AS avg_rating,
      SUM(CASE
                WHEN l.room_type = 'ENTIRE' THEN 1
                ELSE 0 END)             AS entire_home_count,
      SUM(CASE
                WHEN l.room_type = 'PRIVATE_ROOM' THEN 1
                ELSE 0 END)             AS private_room_count
    FROM neighborhoods n
            JOIN boroughs b ON n.borough_id = b.id
            LEFT JOIN listings l ON l.neighborhood_id = n.id
            LEFT JOIN listing_review_summary lrs ON l.id = lrs.listing_id
    GROUP BY n.id, n.name, b.name
    HAVING total_listings > 0
    ORDER BY avg_price DESC;
    `;
}

// Route 5: GET /neighborhoods/safety-ranking
const neighborhoodSafetyRanking_query = (
    limit,
    order
) => {
    return `
    SELECT
  n.id AS neighborhood_id,
  n.name AS neighborhood_name,
  b.name AS borough_name,
  crime_stats.felony_count AS felony_count,
  crime_stats.misdemeanor_count AS misdemeanor_count,
  crime_stats.violation_count AS violation_count,
  crime_stats.total_crime_count AS total_crime_count,
  crime_stats.weighted_crime_score AS weighted_crime_score,
  listing_stats.total_listings AS total_listings,
  listing_stats.avg_listing_price AS avg_listing_price
FROM
  neighborhoods n
  LEFT JOIN boroughs b ON n.borough_id = b.id
  LEFT JOIN (
      SELECT
          ci.neighborhood_id,
          COUNT(CASE WHEN o.level = 'FELONY' THEN 1 END) AS felony_count,
          COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) AS misdemeanor_count,
          COUNT(CASE WHEN o.level = 'VIOLATION' THEN 1 END) AS violation_count,
          COUNT(ci.id) AS total_crime_count,
          (COUNT(CASE WHEN o.level = 'FELONY' THEN 1 END) * 3 +
           COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) * 2 +
           COUNT(CASE WHEN o.level = 'VIOLATION' THEN 1 END) * 1) AS weighted_crime_score
      FROM
          crime_incidents ci
          INNER JOIN offenses o ON ci.offense_id = o.id
      WHERE
          ci.neighborhood_id IS NOT NULL
      GROUP BY
          ci.neighborhood_id
  ) crime_stats ON n.id = crime_stats.neighborhood_id
  LEFT JOIN (
      SELECT
          l.neighborhood_id,
          COUNT(l.id) AS total_listings,
          ROUND(AVG(l.estimated_price), 2) AS avg_listing_price
      FROM
          listings l
      WHERE
          l.neighborhood_id IS NOT NULL
      GROUP BY
          l.neighborhood_id
  ) listing_stats ON n.id = listing_stats.neighborhood_id
WHERE
  crime_stats.neighborhood_id IS NOT NULL
  AND listing_stats.neighborhood_id IS NOT NULL
ORDER BY
  weighted_crime_score ${order === 'safest' ? 'ASC' : 'DESC'}
LIMIT ${limit}
    `;
}

// route 6: GET /hosts/:host_id/profile
const hostProfile_query = (
    host_id
) => {
    return `
    SELECT
   h.id,
   h.is_superhost,
   h.picture_url,
   h.about,
   h.acceptance_rate,
   COUNT(l.id) AS total_listings,
   ROUND(AVG(l.estimated_price), 2) AS avg_listing_price,
   ROUND(MIN(l.estimated_price), 2) AS min_price,
   ROUND(MAX(l.estimated_price), 2) AS max_price,
   ROUND(AVG(lrs.rating), 2) AS avg_rating,
   SUM(lrs.number_of_reviews) AS total_reviews,
   COUNT(DISTINCT n.borough_id) AS boroughs_operated_in,
   COUNT(DISTINCT l.neighborhood_id) AS neighborhoods_operated_in,
   COUNT(CASE WHEN l.room_type = 'ENTIRE' THEN 1 END) AS entire_homes,
   COUNT(CASE WHEN l.room_type = 'PRIVATE_ROOM' THEN 1 END) AS private_rooms
FROM hosts h
LEFT JOIN listings l ON l.host_id = h.id
LEFT JOIN listing_review_summary lrs ON lrs.listing_id = l.id
LEFT JOIN neighborhoods n ON l.neighborhood_id = n.id
WHERE h.id = ${host_id}
GROUP BY h.id, h.is_superhost, h.picture_url, h.about, h.acceptance_rate;
    `;
}

// Route 7: GET /listings/safety-score
const listingSafetyScore_query = (
    neighborhood_id,
    radius_miles,
) => {
    // Convert radius_miles to degree offsets
    // ~1 degree latitude = 69 miles, ~1 degree longitude = 52.3 miles (NYC)
    const latitude_offset = radius_miles / 69;
    const longitude_offset = radius_miles / 52.3;

    return `
WITH listing_base AS (
   SELECT
       l.id                        AS listing_id,
       l.name                      AS listing_name,
       l.estimated_price,
       l.availability_365,
       l.latitude,
       l.longitude,
       n.name                      AS neighborhood_name,
       b.name                      AS borough_name,
       lrs.rating,
       lrs.number_of_reviews,
       ncs.total_crimes            AS neighborhood_total_crimes,
       ncs.weighted_crime_score    AS neighborhood_weighted_crime
   FROM listings l
   JOIN neighborhoods n
       ON l.neighborhood_id = n.id
   JOIN boroughs b
       ON n.borough_id = b.id
   LEFT JOIN listing_review_summary lrs
       ON l.id = lrs.listing_id
   LEFT JOIN mv_neighborhood_crime_stats ncs
       ON l.neighborhood_id = ncs.neighborhood_id
   WHERE l.neighborhood_id = ${neighborhood_id}
),

listing_crime_agg AS (
   SELECT
       lb.listing_id,
       COUNT(ci.id)                                                AS crimes_within_box,
       SUM(CASE WHEN o.level = 'FELONY'      THEN 1 ELSE 0 END)    AS felony_count,
       SUM(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 ELSE 0 END)    AS misdemeanor_count,
       SUM(CASE WHEN o.level = 'VIOLATION'   THEN 1 ELSE 0 END)    AS violation_count
   FROM listing_base lb
   LEFT JOIN crime_incidents ci
       ON ci.latitude  BETWEEN lb.latitude  - ${latitude_offset}
                         AND lb.latitude    + ${latitude_offset}
      AND ci.longitude BETWEEN lb.longitude - ${longitude_offset}
                         AND lb.longitude   + ${longitude_offset}
   LEFT JOIN offenses o
       ON ci.offense_id = o.id
   GROUP BY
       lb.listing_id
)

SELECT
   lb.listing_id,
   lb.listing_name,
   lb.estimated_price,
   lb.availability_365,
   lb.latitude,
   lb.longitude,
   lb.neighborhood_name,
   lb.borough_name,
   lb.rating,
   lb.number_of_reviews,
   COALESCE(lca.crimes_within_box, 0)                             AS crimes_within_box,
   COALESCE(lca.felony_count, 0)                                  AS felony_count,
   COALESCE(lca.misdemeanor_count, 0)                             AS misdemeanor_count,
   COALESCE(lca.violation_count, 0)                               AS violation_count,
   (COALESCE(lca.felony_count, 0)      * 3 +
    COALESCE(lca.misdemeanor_count, 0) * 2 +
    COALESCE(lca.violation_count, 0)   * 1)                        AS listing_weighted_crime,

   lb.neighborhood_total_crimes,
   lb.neighborhood_weighted_crime,

   ROUND(
       CASE
           WHEN lb.neighborhood_weighted_crime IS NULL
                OR lb.neighborhood_weighted_crime = 0
           THEN 100
           ELSE
               (1 - (
                   (COALESCE(lca.felony_count, 0)      * 3 +
                    COALESCE(lca.misdemeanor_count, 0) * 2 +
                    COALESCE(lca.violation_count, 0)   * 1
                   ) / lb.neighborhood_weighted_crime
               )) * 100
       END,
       2
   ) AS safety_score_0_100
FROM listing_base lb
LEFT JOIN listing_crime_agg lca
   ON lb.listing_id = lca.listing_id
ORDER BY safety_score_0_100 DESC;
    `;
}

// route 8: GET /investment/top
const investmentOpportunityRanking_query = (
    limit,
    min_listings
) => {
    return `
    SELECT
   n.id AS neighborhood_id,
   n.name AS neighborhood_name,
   b.name AS borough_name,


   crime_stats.weighted_crime_score AS weighted_crime_score,
   crime_stats.total_crime_count AS total_crime_count,
   citywide_avg_crime.citywide_avg_weighted_crime AS citywide_avg_weighted_crime,


   price_stats.avg_price AS avg_listing_price,
   citywide_avg_price.citywide_avg_price AS citywide_avg_price,


   demand_stats.avg_availability AS avg_availability_365,
   demand_stats.total_listings AS total_listings,


   review_stats.avg_rating AS avg_rating,
   review_stats.avg_review_scores_rating AS avg_review_scores_rating,


   (
       (CASE
           WHEN crime_stats.weighted_crime_score < citywide_avg_crime.citywide_avg_weighted_crime THEN 1
           ELSE 0
       END) * 0.30 +


       (CASE
           WHEN price_stats.avg_price < citywide_avg_price.citywide_avg_price THEN 1
           ELSE 0
       END) * 0.25 +


       (CASE
           WHEN demand_stats.avg_availability < 200 THEN 1
           WHEN demand_stats.avg_availability < 250 THEN 0.5
           ELSE 0
       END) * 0.25 +


       (CASE
           WHEN review_stats.avg_rating >= 4.9 THEN 1
           WHEN review_stats.avg_rating >= 4.8 THEN 0.9
           WHEN review_stats.avg_rating >= 4.5 THEN 0.8
           WHEN review_stats.avg_rating >= 4.0 THEN 0.6
           WHEN review_stats.avg_rating >= 3.5 THEN 0.4
           ELSE 0
       END) * 0.20
   ) AS investment_score


FROM
   neighborhoods n
   LEFT JOIN boroughs b ON n.borough_id = b.id


   LEFT JOIN (
       SELECT
           ci.neighborhood_id,
           COUNT(ci.id) AS total_crime_count,
           (COUNT(CASE WHEN o.level = 'FELONY' THEN 1 END) * 3 +
            COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) * 2 +
            COUNT(CASE WHEN o.level = 'VIOLATION' THEN 1 END) * 1) AS weighted_crime_score
       FROM
           crime_incidents ci
           INNER JOIN offenses o ON ci.offense_id = o.id
       WHERE
           ci.neighborhood_id IS NOT NULL
       GROUP BY
           ci.neighborhood_id
   ) crime_stats ON n.id = crime_stats.neighborhood_id


   CROSS JOIN (
       SELECT
           AVG(weighted_score) AS citywide_avg_weighted_crime
       FROM (
           SELECT
               ci.neighborhood_id,
               (COUNT(CASE WHEN o.level = 'FELONY' THEN 1 END) * 3 +
                COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) * 2 +
                COUNT(CASE WHEN o.level = 'VIOLATION' THEN 1 END) * 1) AS weighted_score
           FROM
               crime_incidents ci
               INNER JOIN offenses o ON ci.offense_id = o.id
           WHERE
               ci.neighborhood_id IS NOT NULL
           GROUP BY
               ci.neighborhood_id
       ) neighborhood_crimes
   ) citywide_avg_crime


   LEFT JOIN (
       SELECT
           l.neighborhood_id,
           AVG(l.estimated_price) AS avg_price
       FROM
           listings l
       WHERE
           l.neighborhood_id IS NOT NULL
           AND l.estimated_price IS NOT NULL
       GROUP BY
           l.neighborhood_id
   ) price_stats ON n.id = price_stats.neighborhood_id


   CROSS JOIN (
       SELECT
           AVG(estimated_price) AS citywide_avg_price
       FROM
           listings
       WHERE
           estimated_price IS NOT NULL
   ) citywide_avg_price


   LEFT JOIN (
       SELECT
           l.neighborhood_id,
           AVG(l.availability_365) AS avg_availability,
           COUNT(l.id) AS total_listings
       FROM
           listings l
       WHERE
           l.neighborhood_id IS NOT NULL
           AND l.availability_365 IS NOT NULL
       GROUP BY
           l.neighborhood_id
   ) demand_stats ON n.id = demand_stats.neighborhood_id


   LEFT JOIN (
       SELECT
           l.neighborhood_id,
           AVG(lrs.rating) AS avg_rating,
           AVG(lrs.review_scores_rating) AS avg_review_scores_rating
       FROM
           listings l
           INNER JOIN listing_review_summary lrs ON l.id = lrs.listing_id
       WHERE
           l.neighborhood_id IS NOT NULL
           AND lrs.rating IS NOT NULL
       GROUP BY
           l.neighborhood_id
   ) review_stats ON n.id = review_stats.neighborhood_id


WHERE
   crime_stats.neighborhood_id IS NOT NULL
   AND price_stats.neighborhood_id IS NOT NULL
   AND demand_stats.neighborhood_id IS NOT NULL
   AND review_stats.neighborhood_id IS NOT NULL
   AND demand_stats.total_listings >= ${min_listings}


ORDER BY
   investment_score DESC,
   avg_rating DESC,
   avg_listing_price ASC


LIMIT ${limit}
    `;
}

// Route 9: GET /neighborhoods/:id/compare
const neighborhoodComparison_query = (
    neighborhood_id,
    start_date,
    end_date
) => {
    return `
WITH neighborhood_info AS (
   SELECT
       n.id   AS neighborhood_id,
       n.name AS neighborhood_name,
       b.name AS borough_name
   FROM neighborhoods n
   JOIN boroughs b ON n.borough_id = b.id
   WHERE n.id = ${neighborhood_id}
),


listing_stats AS (
   SELECT
       l.neighborhood_id,
       COUNT(l.id) AS total_listings,
       ROUND(AVG(l.estimated_price), 2)        AS avg_price,
       ROUND(MIN(l.estimated_price), 2)        AS min_price,
       ROUND(MAX(l.estimated_price), 2)        AS max_price,
       ROUND(AVG(l.availability_365), 1)       AS avg_availability,
       ROUND(AVG(lrs.rating), 2)               AS avg_rating,
       ROUND(AVG(lrs.review_scores_rating), 2) AS avg_review_scores_rating
   FROM listings l
   LEFT JOIN listing_review_summary lrs
       ON l.id = lrs.listing_id
   WHERE l.neighborhood_id = ${neighborhood_id}
     AND l.estimated_price IS NOT NULL
   GROUP BY l.neighborhood_id
),


neighborhood_crime_stats AS (
   SELECT
       ci.neighborhood_id,
       COUNT(*) AS total_crimes,
       COUNT(CASE WHEN o.level = 'FELONY'      THEN 1 END) AS felony_count,
       COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) AS misdemeanor_count,
       COUNT(CASE WHEN o.level = 'VIOLATION'   THEN 1 END) AS violation_count,
       (
           COUNT(CASE WHEN o.level = 'FELONY'      THEN 1 END) * 3 +
           COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) * 2 +
           COUNT(CASE WHEN o.level = 'VIOLATION'   THEN 1 END) * 1
       ) AS weighted_crime_score
   FROM crime_incidents ci
   JOIN offenses o ON ci.offense_id = o.id
   WHERE ci.neighborhood_id = ${neighborhood_id}
     AND ci.complaint_date >= ${start_date}
     AND ci.complaint_date <= ${end_date}
   GROUP BY ci.neighborhood_id
),


crime_category_stats AS (
   SELECT
       ci.neighborhood_id,
       o.category AS offense_category,
       COUNT(*)   AS category_crime_count
   FROM crime_incidents ci
   JOIN offenses o ON ci.offense_id = o.id
   WHERE ci.neighborhood_id = ${neighborhood_id}
     AND ci.complaint_date >= ${start_date}
     AND ci.complaint_date <= ${end_date}
   GROUP BY ci.neighborhood_id, o.category
),


per_listing_crime_exposure AS (
   SELECT
       l.neighborhood_id,
       AVG(
           (
               SELECT COUNT(*)
               FROM crime_incidents ci
               WHERE ci.neighborhood_id = l.neighborhood_id
                 AND ci.latitude  BETWEEN l.latitude  - 0.015 AND l.latitude  + 0.015
                 AND ci.longitude BETWEEN l.longitude - 0.020 AND l.longitude + 0.020
                 AND ci.complaint_date >= ${start_date}
                 AND ci.complaint_date <= ${end_date}
           )
       ) AS avg_crimes_per_listing_1mile
   FROM listings l
   WHERE l.neighborhood_id = ${neighborhood_id}
   GROUP BY l.neighborhood_id
),


all_neighborhood_crime AS (
   SELECT
       ci.neighborhood_id,
       (
           COUNT(CASE WHEN o.level = 'FELONY'      THEN 1 END) * 3 +
           COUNT(CASE WHEN o.level = 'MISDEMEANOR' THEN 1 END) * 2 +
           COUNT(CASE WHEN o.level = 'VIOLATION'   THEN 1 END) * 1
       ) AS weighted_crime_score
   FROM crime_incidents ci
   JOIN offenses o ON ci.offense_id = o.id
   WHERE ci.neighborhood_id IS NOT NULL
     AND ci.complaint_date >= ${start_date}
     AND ci.complaint_date <= ${end_date}
   GROUP BY ci.neighborhood_id
),


neighborhood_ranking AS (
   SELECT
       anc.neighborhood_id,
       anc.weighted_crime_score,
       (
           SELECT COUNT(*)
           FROM all_neighborhood_crime anc2
           WHERE anc2.weighted_crime_score < anc.weighted_crime_score
       ) + 1 AS safety_rank,
       (
           SELECT COUNT(*)
           FROM all_neighborhood_crime
       ) AS total_neighborhoods
   FROM all_neighborhood_crime anc
),


crime_range AS (
   SELECT
       MIN(weighted_crime_score) AS min_weighted_crime,
       MAX(weighted_crime_score) AS max_weighted_crime
   FROM all_neighborhood_crime
),


monthly_crime_trends AS (
   SELECT
       ci.neighborhood_id,
       o.category AS offense_category,
       YEAR(ci.complaint_date)  AS year_value,
       MONTH(ci.complaint_date) AS month_value,
       COUNT(*) AS monthly_crime_count
   FROM crime_incidents ci
   JOIN offenses o ON ci.offense_id = o.id
   WHERE ci.neighborhood_id = ${neighborhood_id}
     AND ci.complaint_date >= ${start_date}
     AND ci.complaint_date <= ${end_date}
   GROUP BY
       ci.neighborhood_id,
       o.category,
       YEAR(ci.complaint_date),
       MONTH(ci.complaint_date)
),


crime_trend_analysis AS (
   SELECT
       offense_category,
       CASE
           WHEN AVG(CASE WHEN month_value >= 7 THEN monthly_crime_count END) >
                AVG(CASE WHEN month_value <  7 THEN monthly_crime_count END) * 1.1
           THEN 'increasing'
           WHEN AVG(CASE WHEN month_value >= 7 THEN monthly_crime_count END) <
                AVG(CASE WHEN month_value <  7 THEN monthly_crime_count END) * 0.9
           THEN 'decreasing'
           ELSE 'stable'
       END AS crime_trend
   FROM monthly_crime_trends
   GROUP BY offense_category
)


SELECT
   ni.neighborhood_id,
   ni.neighborhood_name,
   ni.borough_name,


   ls.total_listings,
   ls.avg_price,
   ls.min_price,
   ls.max_price,
   ls.avg_availability,
   ls.avg_rating,
   ls.avg_review_scores_rating,


   ncs.total_crimes,
   ncs.felony_count,
   ncs.misdemeanor_count,
   ncs.violation_count,
   ncs.weighted_crime_score,


   ccs.offense_category,
   ccs.category_crime_count,


   ROUND(
       ncs.total_crimes / NULLIF(ls.total_listings, 0),
       2
   ) AS crimes_per_listing,


   ROUND(
       plce.avg_crimes_per_listing_1mile,
       2
   ) AS avg_crimes_per_listing_1mile,


   ROUND(
       CASE
           WHEN cr.max_weighted_crime = cr.min_weighted_crime
           THEN 100
           ELSE (
               (cr.max_weighted_crime - ncs.weighted_crime_score) /
               (cr.max_weighted_crime - cr.min_weighted_crime)
           ) * 100
       END,
       2
   ) AS safety_score_0_100,


   nr.safety_rank,
   nr.total_neighborhoods,
   ROUND(
       (nr.safety_rank - 1) * 100.0 / nr.total_neighborhoods,
       2
   ) AS safer_than_pct,


   cta.crime_trend


FROM neighborhood_info ni
LEFT JOIN listing_stats              ls  ON ni.neighborhood_id = ls.neighborhood_id
LEFT JOIN neighborhood_crime_stats   ncs ON ni.neighborhood_id = ncs.neighborhood_id
LEFT JOIN crime_category_stats       ccs ON ni.neighborhood_id = ccs.neighborhood_id
LEFT JOIN per_listing_crime_exposure plce ON ni.neighborhood_id = plce.neighborhood_id
LEFT JOIN neighborhood_ranking       nr  ON ni.neighborhood_id = nr.neighborhood_id
CROSS JOIN crime_range               cr
LEFT JOIN crime_trend_analysis       cta ON ccs.offense_category = cta.offense_category
ORDER BY ccs.offense_category;
    `;
}

// Route 10: GET /listings/best-value
const bestValueListings_query = (
    min_availability,
    min_rating,
    limit
) => {
    return `
    WITH neighborhood_averages AS (
   SELECT
       neighborhood_id,
       AVG(estimated_price) AS avg_price
   FROM listings
   GROUP BY neighborhood_id
),
neighborhood_crime_stats AS (
   SELECT
       ci.neighborhood_id,
       COUNT(*) AS total_crimes,
       SUM(CASE
           WHEN o.level = 'FELONY' THEN 3
           WHEN o.level = 'MISDEMEANOR' THEN 2
           ELSE 1
       END) AS weighted_crime_score
   FROM crime_incidents ci
   JOIN offenses o ON ci.offense_id = o.id
   GROUP BY ci.neighborhood_id
),
citywide_avg_crime AS (
   SELECT
       AVG(total_crimes) AS avg_crime,
       AVG(weighted_crime_score) AS avg_weighted_crime
   FROM neighborhood_crime_stats
),
price_range AS (
   SELECT
       MIN(estimated_price) AS min_price,
       MAX(estimated_price) AS max_price
   FROM listings
   WHERE estimated_price > 0
),
crime_range AS (
   SELECT
       MIN(weighted_crime_score) AS min_weighted_crimes,
       MAX(weighted_crime_score) AS max_weighted_crimes
   FROM neighborhood_crime_stats
)
SELECT
   l.id,
   l.name AS listing_name,
   l.estimated_price AS price,
   l.availability_365,
   n.name AS neighborhood_name,
   b.name AS borough_name,
   lrs.rating,
   lrs.number_of_reviews,
   na.avg_price AS neighborhood_avg_price,
   ncs.total_crimes AS neighborhood_crimes,
   ncs.weighted_crime_score AS neighborhood_weighted_crimes,
   cac.avg_crime AS citywide_avg_crime,
   ROUND(
       ((pr.max_price - l.estimated_price) / (pr.max_price - pr.min_price)) * 100,
       2
   ) AS price_score,
   ROUND(
       ((cr.max_weighted_crimes - ncs.weighted_crime_score) /
        (cr.max_weighted_crimes - cr.min_weighted_crimes)) * 100,
       2
   ) AS safety_score,


   ROUND(lrs.rating * 20, 2) AS rating_score,
   ROUND(
       (
           ((pr.max_price - l.estimated_price) / (pr.max_price - pr.min_price)) * 100 * 0.35 +
           ((cr.max_weighted_crimes - ncs.weighted_crime_score) /
            (cr.max_weighted_crimes - cr.min_weighted_crimes)) * 100 * 0.40 +
           lrs.rating * 20 * 0.25
       ),
       2
   ) AS value_score
FROM listings l
JOIN neighborhoods n ON l.neighborhood_id = n.id
JOIN boroughs b ON n.borough_id = b.id
INNER JOIN listing_review_summary lrs ON l.id = lrs.listing_id
JOIN neighborhood_averages na ON l.neighborhood_id = na.neighborhood_id
JOIN neighborhood_crime_stats ncs ON l.neighborhood_id = ncs.neighborhood_id
CROSS JOIN citywide_avg_crime cac
CROSS JOIN price_range pr
CROSS JOIN crime_range cr
WHERE l.estimated_price < na.avg_price
 AND ncs.weighted_crime_score < cac.avg_weighted_crime
 AND l.availability_365 >= ${min_availability}
 AND lrs.rating >= ${min_rating}
ORDER BY value_score DESC
LIMIT ${limit};
    `;
}


// Route 11: GET /listings/exceptional-efficiency
// Finds listings with exceptionally low price-per-person
// A listing qualifies if its price-per-person is lower than the cheapest
// available listing in any smaller accommodation tier, or if no smaller tier exists.
const exceptionalEfficiencyListings_query = () => {
    return `
WITH GlobalMinRatios AS (
    SELECT
        l.accommodates,
        MIN(l.estimated_price / NULLIF(l.accommodates, 0)) AS min_ppp_in_tier
    FROM listings l
    WHERE
        l.estimated_price IS NOT NULL
        AND l.accommodates > 0
    GROUP BY
        l.accommodates
),

TierFloors AS (
    SELECT
        CurrentTier.accommodates,
        MIN(SmallerTier.min_ppp_in_tier) AS absolute_floor_ratio
    FROM GlobalMinRatios CurrentTier
    LEFT JOIN GlobalMinRatios SmallerTier
        ON SmallerTier.accommodates < CurrentTier.accommodates
    GROUP BY
        CurrentTier.accommodates
)

SELECT
    l.id,
    l.name,
    l.estimated_price,
    l.accommodates,
    ROUND(l.estimated_price / NULLIF(l.accommodates, 0), 2) AS price_per_person
FROM listings l
JOIN TierFloors tf
    ON l.accommodates = tf.accommodates
WHERE
    l.estimated_price IS NOT NULL
    AND l.accommodates > 0
    AND (
        tf.absolute_floor_ratio IS NULL
        OR (l.estimated_price / NULLIF(l.accommodates, 0)) < tf.absolute_floor_ratio
    )
ORDER BY
    price_per_person;
    `;
}

// TODO: Implement routes 12-16

// Route 12: GET /boroughs
const getBoroughs_query = () => {
    return `
    `;
}

// Route 12: GET /neighborhoods
const getNeighborhoods_query = () => {
    return `
    `;
}

// Route 13: GET /listings/:listing_id
const getListingDetails_query = (listing_id) => {
    return `
    SELECT 
        l.id,
        l.name,
        l.estimated_price AS price,
        l.room_type,
        l.accommodates,
        l.bedrooms,
        l.beds,
        l.bathrooms,
        l.availability_365,
        l.latitude,
        l.longitude,
        l.neighborhood_id,
        l.picture_url,
        n.name AS neighborhood_name,
        b.id AS borough_id,
        b.name AS borough_name,
        lrs.rating,
        lrs.number_of_reviews,
        lrs.reviews_per_month,
        lrs.review_scores_location,
        h.id AS host_id,
        h.is_superhost,
        h.picture_url AS host_picture_url,
        h.about AS host_about,
        h.acceptance_rate AS host_acceptance_rate
    FROM listings l
    JOIN neighborhoods n ON l.neighborhood_id = n.id
    JOIN boroughs b ON n.borough_id = b.id
    LEFT JOIN listing_review_summary lrs ON l.id = lrs.listing_id
    LEFT JOIN hosts h ON l.host_id = h.id
    WHERE l.id = ${listing_id};
    `;
}

// Route 14: GET /crimes/map
const getCrimesForMap_query = (
    min_lat,
    max_lat,
    min_lng,
    max_lng,
    start_date,
    end_date,
    offense_level
) => {
    return `
    SELECT
        ci.id,
        ci.latitude,
        ci.longitude,
        ci.complaint_date,
        o.level AS offense_level,
        o.category AS offense_category,
        o.description AS offense_description
    FROM crime_incidents ci
    JOIN offenses o ON ci.offense_id = o.id
    WHERE ci.latitude IS NOT NULL
      AND ci.longitude IS NOT NULL
      AND ci.latitude BETWEEN ${min_lat} AND ${max_lat}
      AND ci.longitude BETWEEN ${min_lng} AND ${max_lng}
      AND ci.complaint_date >= ${start_date}
      AND ci.complaint_date <= ${end_date}
      ${offense_level ? `AND o.level = ${offense_level}` : ''}
    ORDER BY ci.complaint_date DESC, ci.id DESC
    `;
}

// Route 15: GET /listings/map
const getListingsForMap_query = (
    min_lat,
    max_lat,
    min_lng,
    max_lng,
    borough_id,
    min_price,
    max_price
) => {
    const priceClause =
        min_price !== null && max_price !== null
            ? `AND l.estimated_price BETWEEN ${min_price} AND ${max_price}`
            : min_price !== null
                ? `AND l.estimated_price >= ${min_price}`
                : max_price !== null
                    ? `AND l.estimated_price <= ${max_price}`
                    : '';

    return `
    SELECT
        l.id,
        l.latitude,
        l.longitude,
        l.estimated_price,
        l.room_type,
        lrs.rating,
        n.name AS neighborhood_name
    FROM listings l
    LEFT JOIN listing_review_summary lrs ON l.id = lrs.listing_id
    LEFT JOIN neighborhoods n ON l.neighborhood_id = n.id
    LEFT JOIN boroughs b ON n.borough_id = b.id
    WHERE l.latitude IS NOT NULL
      AND l.longitude IS NOT NULL
      AND l.latitude BETWEEN ${min_lat} AND ${max_lat}
      AND l.longitude BETWEEN ${min_lng} AND ${max_lng}
      ${borough_id ? `AND b.id = ${borough_id}` : ''}
      ${priceClause}
    ORDER BY lrs.rating DESC, l.id ASC
    LIMIT 1000;
    `;
}

// Route 16: GET /statistics/overview
const getOverviewStatistics_query = () => {
    return `
    `;
}

module.exports = {
    filteredListingSearch_query,
    crimeIncidentSearch_query,
    boroughCrimeStats_query,
    neighborhoodPricing_query,
    neighborhoodSafetyRanking_query,
    hostProfile_query,
    listingSafetyScore_query,
    investmentOpportunityRanking_query,
    neighborhoodComparison_query,
    bestValueListings_query,
    exceptionalEfficiencyListings_query,
    getBoroughs_query,
    getNeighborhoods_query,
    getListingDetails_query,
    getCrimesForMap_query,
    getListingsForMap_query,
    getOverviewStatistics_query
};