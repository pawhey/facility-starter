import { API_BASE as API } from './api.js';
import { token } from './auth.js';

let es = null;
const pending = new Map(); // event -> Set<handler>

function ensure(){
  if (es && es.readyState !== 2) return es;
  if (!token.value) return null;
  try {
    es = new EventSource(`${API}/api/events/stream?token=${encodeURIComponent(token.value)}`);
    // re-bind registered handlers
    for (const [evt, set] of pending.entries()){
      for (const h of set) es.addEventListener(evt, h);
    }
    // handle reconnect errors silently
    es.onerror = () => {};
  } catch {}
  return es;
}

export function subscribe(eventName, handler){
  if (!pending.has(eventName)) pending.set(eventName, new Set());
  pending.get(eventName).add(handler);
  const src = ensure();
  if (src) src.addEventListener(eventName, handler);
  return () => {
    pending.get(eventName)?.delete(handler);
    if (es) try { es.removeEventListener(eventName, handler); } catch {}
  };
}

