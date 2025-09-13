export const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:${import.meta.env.VITE_API_PORT || 3000}`
    : 'http://localhost:3000');

