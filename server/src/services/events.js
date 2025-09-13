import jwt from 'jsonwebtoken';

const clients = new Set();
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export function stream(req, res){
  // Auth via token query param for SSE
  const token = (req.query.token || '').toString();
  try {
    if (!token) throw new Error('no token');
    req.user = jwt.verify(token, SECRET);
  } catch {
    return res.status(401).end();
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  // initial keepalive
  res.write(`event: ping\n`);
  res.write(`data: ok\n\n`);

  clients.add(res);
  req.on('close', () => { clients.delete(res); });
}

export function broadcast(eventName, payload){
  const evt = `event: ${eventName}\n`;
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const c of clients) {
    try { c.write(evt); c.write(data); } catch {}
  }
}

