// Simple in-memory cache for frequently accessed data
const cache = new Map();
const TTL = 5 * 60 * 1000; // 5 minutes

export function get(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiry) {
    cache.delete(key);
    return null;
  }
  return item.value;
}

export function set(key, value, ttl = TTL) {
  cache.set(key, { value, expiry: Date.now() + ttl });
}

export function clear(key) {
  cache.delete(key);
}

export function clearAll() {
  cache.clear();
}