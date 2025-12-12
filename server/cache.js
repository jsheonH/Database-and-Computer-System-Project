// Simple in-memory cache for API responses
// Since all data is static, cache entries never expire

const cache = new Map();

// Generate a deterministic cache key from route path, params, and query
function getCacheKey(path, params = {}, query = {}) {
  // Replace path params with actual values
  let resolvedPath = path;
  Object.keys(params).forEach((key) => {
    resolvedPath = resolvedPath.replace(`:${key}`, params[key]);
  });

  // Normalize query params: sort keys and include all params
  // Include undefined ones for consistency - normalized to empty string
  const normalizedQuery = {};
  Object.keys(query)
    .sort()
    .forEach((key) => {
      // Use empty string for undefined/null to ensure consistency
      normalizedQuery[key] =
        query[key] !== undefined && query[key] !== null ? query[key] : "";
    });

  // Create query string from normalized params
  const queryString = Object.keys(normalizedQuery)
    .map((key) => `${key}=${normalizedQuery[key]}`)
    .join("&");

  // Combine path and query
  return queryString ? `${resolvedPath}?${queryString}` : resolvedPath;
}

// Get cached result
function getCached(key) {
  return cache.get(key) || null;
}

// Store result in cache
function setCache(key, value) {
  cache.set(key, value);
}

// Check if key exists in cache
function hasCache(key) {
  return cache.has(key);
}

module.exports = {
  getCacheKey,
  getCached,
  setCache,
  hasCache,
};
