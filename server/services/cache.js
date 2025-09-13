const NodeCache = require('node-cache');

// Create a new cache instance with a TTL of 1 hour
const cache = new NodeCache({ stdTTL: 3600 });

module.exports = cache;