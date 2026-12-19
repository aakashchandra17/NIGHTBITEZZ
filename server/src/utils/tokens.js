import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const CUSTOMER_COOKIE_NAME = 'nb_customer_token';
export const ADMIN_COOKIE_NAME = 'nb_admin_token';

export function signCustomerToken(customer) {
  return jwt.sign(
    {
      sub: String(customer._id),
      role: 'CUSTOMER',
      type: 'customer',
    },
    env.jwtCustomerSecret,
    {
      expiresIn: env.jwtExpiresIn,
      audience: 'nightbite-customer',
      issuer: 'nightbite-api',
    }
  );
}

export function verifyCustomerToken(token) {
  return jwt.verify(token, env.jwtCustomerSecret, {
    audience: 'nightbite-customer',
    issuer: 'nightbite-api',
  });
}

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: String(admin._id),
      role: 'ADMIN',
      type: 'admin',
    },
    env.jwtAdminSecret,
    {
      expiresIn: env.adminJwtExpiresIn,
      audience: 'nightbite-admin',
      issuer: 'nightbite-api',
    }
  );
}

export function verifyAdminToken(token) {
  return jwt.verify(token, env.jwtAdminSecret, {
    audience: 'nightbite-admin',
    issuer: 'nightbite-api',
  });
}

export function buildCookieOptions(maxAgeMs) {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: maxAgeMs,
    path: '/',
  };
}
