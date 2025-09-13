import { ref } from 'vue';
import { API_BASE as API } from './api.js';

// Prefer sessionStorage so closing the tab clears auth
// Also clear any legacy localStorage tokens
try { localStorage.removeItem('token'); localStorage.removeItem('user'); } catch {}

export const token = ref(sessionStorage.getItem('token') || '');
export const currentUser = ref(sessionStorage.getItem('user') ? JSON.parse(sessionStorage.getItem('user')) : null);

export async function login({ username, password }){
  const res = await fetch(`${API}/api/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password }) });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  token.value = data.token; currentUser.value = data.user;
  sessionStorage.setItem('token', token.value);
  sessionStorage.setItem('user', JSON.stringify(currentUser.value));
}

export function logout(){
  token.value='';
  currentUser.value=null;
  try { sessionStorage.removeItem('token'); sessionStorage.removeItem('user'); } catch {}
  try { localStorage.removeItem('token'); localStorage.removeItem('user'); } catch {}
}

// Do not clear session on refresh; sessionStorage already clears on tab close

export async function authFetch(url, opts={}){
  const headers = { ...(opts.headers||{}), 'Authorization': token.value ? `Bearer ${token.value}` : undefined };
  const res = await fetch(url, { ...opts, headers });
  return res;
}
