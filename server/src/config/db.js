import mongoose from 'mongoose';
import { env } from './env.js';

let cached = globalThis.__nightbiteMongoose;
if (!cached) {
  cached = globalThis.__nightbiteMongoose = { conn: null, promise: null };
}

export async function connectDB(uri = env.mongodbUri) {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  mongoose.set('strictQuery', true);

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).then((m) => m.connection);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
