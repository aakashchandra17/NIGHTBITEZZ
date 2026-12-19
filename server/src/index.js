import { connectDB } from './config/db.js';
import { env, validateSecrets } from './config/env.js';
import { createApp } from './app.js';

async function start() {
  validateSecrets();
  await connectDB();
  console.log('[NIGHTBITE] Connected to MongoDB');

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[NIGHTBITE] API server listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('[NIGHTBITE] Failed to start server:', err);
  process.exit(1);
});
