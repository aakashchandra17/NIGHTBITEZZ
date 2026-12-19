import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export async function ensureSeedAdmin() {
  const email = (process.env.ADMIN_SEED_EMAIL || 'admin@nightbite.local').toLowerCase().trim();
  const name = (process.env.ADMIN_SEED_NAME || 'Nightbite Commander').trim();
  const password = process.env.ADMIN_SEED_PASSWORD;

  if (!password) {
    throw new Error('ADMIN_SEED_PASSWORD environment variable is required to seed an admin.');
  }

  let admin = await Admin.findOne({ email });
  if (!admin) {
    const passwordHash = await bcrypt.hash(password, 12);
    admin = await Admin.create({
      name,
      email,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    });
    console.log(`[SEED] Created initial admin account: ${email}`);
  } else {
    console.log(`[SEED] Admin account already exists: ${email}`);
  }
  return admin;
}

if (process.argv[1]?.endsWith('seedAdmin.js')) {
  connectDB(env.mongodbUri)
    .then(async () => {
      await ensureSeedAdmin();
      process.exit(0);
    })
    .catch((err) => {
      console.error('[SEED ERROR]', err);
      process.exit(1);
    });
}
