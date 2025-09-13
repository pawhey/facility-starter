import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import routes from './routes.js';

dotenv.config();

const app = express();

// middleware
app.use(cors());
// allow larger payloads for image uploads
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// static uploads
const uploadsDir = path.join(process.cwd(), 'server', 'uploads');
try { fs.mkdirSync(uploadsDir, { recursive: true }); } catch {}
app.use('/uploads', express.static(uploadsDir));

// health
app.get('/health', (req, res) => res.json({ ok: true }));

// api routes
app.use('/api', routes);

// not found handler
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

export function startServer(port, attempts = 5){
  const srv = app.listen(port, () => {
    process.env.PORT = String(port);
    console.log(`API running on http://localhost:${port}`);
  });
  srv.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE' && attempts > 0) {
      const next = Number(port) + 1;
      console.warn(`Port ${port} in use. Retrying on ${next}...`);
      setTimeout(() => startServer(next, attempts - 1), 300);
    } else {
      console.error('Failed to start server:', err);
      process.exit(1);
    }
  });
}

// Start server
const PORT = process.env.PORT || 3000;
startServer(PORT);

