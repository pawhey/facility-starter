import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
import { startServer } from './src/index.js';
startServer(process.env.PORT || 3000);