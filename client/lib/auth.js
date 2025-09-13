export async function authFetch(input, init = {}) {
  // Add authorization header if token is available (example)
  const token = localStorage.getItem('authToken');
  const headers = new Headers(init.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(input, { ...init, headers });
  return response;
}
