import { connectDB } from '../server/src/config/db.js';
import { validateSecrets } from '../server/src/config/env.js';
import { createApp } from '../server/src/app.js';

let cachedApp = null;

export default async function handler(req, res) {
  validateSecrets();
  await connectDB();
  if (!cachedApp) {
    cachedApp = createApp();
  }
  return cachedApp(req, res);
}
