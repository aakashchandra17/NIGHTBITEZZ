import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';
import { Admin } from '../models/Admin.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  ADMIN_COOKIE_NAME,
  buildCookieOptions,
  signAdminToken,
} from '../utils/tokens.js';
import { env, isGoogleAuthConfigured } from '../config/env.js';

const router = express.Router();
export const MAX_ADMINS = 4;

const adminLoginSchema = z.object({
  email: z.string().trim().email('Valid admin email is required'),
  password: z.string().min(1, 'Password is required'),
});

const adminGoogleSchema = z.object({
  credential: z.string().min(10, 'Google credential token is required'),
});

const adminRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  setupKey: z.string().optional().default(''),
});

function sanitizeAdmin(doc) {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    avatarUrl: doc.avatarUrl || '',
    role: 'ADMIN',
    lastLoginAt: doc.lastLoginAt,
  };
}

function sendAdminAuthResponse(res, admin, statusCode = 200) {
  const token = signAdminToken(admin);
  res.cookie(ADMIN_COOKIE_NAME, token, buildCookieOptions(12 * 60 * 60 * 1000));
  return res.status(statusCode).json({
    admin: sanitizeAdmin(admin),
    token,
  });
}

router.get('/providers', async (_req, res, next) => {
  try {
    const adminCount = await Admin.countDocuments();
    res.json({
      adminCount,
      maxAdmins: MAX_ADMINS,
      canCreateAdmin: adminCount < MAX_ADMINS,
      hasAdminAccount: adminCount > 0,
      requiresSetupKey: Boolean(env.adminSetupKey),
      googleEnabled: isGoogleAuthConfigured(),
      googleClientId: env.googleClientId || null,
    });
  } catch (err) {
    next(err);
  }
});

async function handleAdminCreateAccount(req, res, next) {
  try {
    const existingCount = await Admin.countDocuments();
    if (existingCount >= MAX_ADMINS) {
      return res.status(403).json({
        message: `Maximum limit of ${MAX_ADMINS} admin accounts has been reached.`,
      });
    }

    const parsed = adminRegisterSchema.parse(req.body);
    if (env.adminSetupKey && parsed.setupKey !== env.adminSetupKey) {
      return res.status(403).json({ message: 'Invalid admin setup key.' });
    }

    const email = parsed.email.toLowerCase();
    const duplicate = await Admin.findOne({ email }).lean();
    if (duplicate) {
      return res.status(409).json({ message: 'An admin account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const admin = await Admin.create({
      name: parsed.name,
      email,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
      lastLoginAt: new Date(),
    });

    return sendAdminAuthResponse(res, admin, 201);
  } catch (err) {
    return next(err);
  }
}

router.post('/register', authLimiter, handleAdminCreateAccount);
router.post('/setup', authLimiter, handleAdminCreateAccount);

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = adminLoginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }
    if (!admin.passwordHash) {
      return res.status(401).json({
        message: 'This admin account uses Google Sign-In. Please continue with Google.',
      });
    }
    if (!admin.isActive || admin.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin account is inactive or unauthorized.' });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    return sendAdminAuthResponse(res, admin, 200);
  } catch (err) {
    return next(err);
  }
});

router.post('/google', authLimiter, async (req, res, next) => {
  try {
    if (!isGoogleAuthConfigured()) {
      return res.status(503).json({
        message:
          'Google authentication is not configured. Set GOOGLE_CLIENT_ID in server environment variables.',
        missingConfig: ['GOOGLE_CLIENT_ID'],
      });
    }

    const { credential } = adminGoogleSchema.parse(req.body);
    const client = new OAuth2Client(env.googleClientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
      return res.status(401).json({ message: 'Unverified Google account token.' });
    }

    const email = payload.email.toLowerCase();
    let admin = await Admin.findOne({
      $or: [{ googleId: payload.sub }, { email }],
    });

    if (!admin) {
      const existingCount = await Admin.countDocuments();
      if (existingCount >= MAX_ADMINS) {
        return res.status(403).json({
          message: `Maximum limit of ${MAX_ADMINS} admin accounts reached.`,
        });
      }

      if (
        env.adminAllowedEmails.length > 0 &&
        !env.adminAllowedEmails.includes(email)
      ) {
        return res.status(403).json({
          message:
            'Forbidden: This Google account is not authorized for NIGHTBITEZZ Admin access.',
        });
      }

      admin = await Admin.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        avatarUrl: payload.picture || '',
        role: 'ADMIN',
        isActive: true,
        lastLoginAt: new Date(),
      });
    } else {
      if (!admin.isActive || admin.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Admin account is inactive or unauthorized.' });
      }
      if (!admin.googleId) admin.googleId = payload.sub;
      if (!admin.avatarUrl && payload.picture) admin.avatarUrl = payload.picture;
      admin.lastLoginAt = new Date();
      await admin.save();
    }

    return sendAdminAuthResponse(res, admin, 200);
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticateAdmin, (req, res) => {
  res.json({ admin: sanitizeAdmin(req.admin) });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
  res.json({ message: 'Admin logged out.' });
});

export default router;
