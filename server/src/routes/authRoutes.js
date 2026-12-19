import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';
import { Customer } from '../models/Customer.js';
import { OtpChallenge } from '../models/OtpChallenge.js';
import { authenticateCustomer } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  CUSTOMER_COOKIE_NAME,
  buildCookieOptions,
  signCustomerToken,
} from '../utils/tokens.js';
import {
  env,
  isGoogleAuthConfigured,
  isSmsOtpConfigured,
  isSmtpConfigured,
} from '../config/env.js';

const router = express.Router();

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Invalid email address').optional().or(z.literal('')),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, 'Phone must be 10 to 15 digits')
      .optional()
      .or(z.literal('')),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  })
  .refine((data) => Boolean(data.email || data.phone), {
    message: 'Either email or phone number is required',
  });

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or phone is required').optional(),
  email: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  password: z.string().min(1, 'Password is required'),
});

const otpSendSchema = z.object({
  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/, 'Enter a valid phone number'),
});

const otpVerifySchema = z.object({
  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/, 'Enter a valid phone number'),
  code: z.string().trim().regex(/^[0-9]{6}$/, 'OTP must be 6 digits'),
  name: z.string().trim().min(2).max(80).optional(),
});

const googleLoginSchema = z.object({
  credential: z.string().min(10, 'Google credential token is required'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  defaultHostel: z.string().trim().nullable().optional(),
  defaultRoom: z.string().trim().max(20).optional(),
});

function sanitizeCustomer(doc) {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email || null,
    phone: doc.phone || null,
    avatarUrl: doc.avatarUrl || '',
    role: 'CUSTOMER',
    defaultHostel: doc.defaultHostel || null,
    defaultRoom: doc.defaultRoom || '',
    createdAt: doc.createdAt,
  };
}

function sendCustomerAuthResponse(res, customer, statusCode = 200) {
  const token = signCustomerToken(customer);
  res.cookie(CUSTOMER_COOKIE_NAME, token, buildCookieOptions(7 * 24 * 60 * 60 * 1000));
  return res.status(statusCode).json({
    customer: sanitizeCustomer(customer),
    token,
  });
}

router.get('/providers', (_req, res) => {
  res.json({
    emailPasswordEnabled: true,
    phonePasswordEnabled: true,
    otpEnabled: isSmsOtpConfigured(),
    googleEnabled: isGoogleAuthConfigured(),
    smtpEnabled: isSmtpConfigured(),
    googleClientId: env.googleClientId || null,
  });
});

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.parse(req.body);
    const email = parsed.email ? parsed.email.toLowerCase() : undefined;
    const phone = parsed.phone ? parsed.phone : undefined;

    if (email) {
      const existingEmail = await Customer.findOne({ email }).lean();
      if (existingEmail) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }
    }
    if (phone) {
      const existingPhone = await Customer.findOne({ phone }).lean();
      if (existingPhone) {
        return res.status(409).json({ message: 'An account with this phone number already exists.' });
      }
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);

    // Role is hardcoded to 'CUSTOMER' and immutable in the schema; never read req.body.role
    const customer = await Customer.create({
      name: parsed.name,
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      passwordHash,
      role: 'CUSTOMER',
      lastLoginAt: new Date(),
    });

    return sendCustomerAuthResponse(res, customer, 201);
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const identifier = (parsed.identifier || parsed.email || parsed.phone || '').trim();
    if (!identifier) {
      return res.status(400).json({ message: 'Email or phone number is required.' });
    }

    const isEmail = identifier.includes('@');
    const query = isEmail ? { email: identifier.toLowerCase() } : { phone: identifier };

    const customer = await Customer.findOne(query).select('+passwordHash');
    if (!customer || !customer.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    if (!customer.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated.' });
    }

    const matches = await bcrypt.compare(parsed.password, customer.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    customer.lastLoginAt = new Date();
    await customer.save();

    return sendCustomerAuthResponse(res, customer, 200);
  } catch (err) {
    return next(err);
  }
});

router.post('/otp/send', authLimiter, async (req, res, next) => {
  try {
    if (!isSmsOtpConfigured()) {
      return res.status(503).json({
        message:
          'Phone OTP service is not configured. Configure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER in environment variables.',
        missingConfig: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
      });
    }

    const { phone } = otpSendSchema.parse(req.body);
    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = await bcrypt.hash(code, 10);

    await OtpChallenge.deleteMany({ phone });
    await OtpChallenge.create({
      phone,
      codeHash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const authHeader = Buffer.from(
      `${env.twilioAccountSid}:${env.twilioAuthToken}`
    ).toString('base64');

    const body = new URLSearchParams({
      To: phone,
      From: env.twilioFromNumber,
      Body: `Your NIGHTBITEZZ midnight login OTP is ${code}. Valid for 5 minutes.`,
    });

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.twilioAccountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      }
    );

    if (!response.ok) {
      await OtpChallenge.deleteMany({ phone });
      return res.status(502).json({ message: 'Failed to dispatch SMS OTP via Twilio.' });
    }

    return res.json({ message: 'OTP sent successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/otp/verify', authLimiter, async (req, res, next) => {
  try {
    if (!isSmsOtpConfigured()) {
      return res.status(503).json({
        message:
          'Phone OTP service is not configured. Configure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER in environment variables.',
        missingConfig: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
      });
    }

    const { phone, code, name } = otpVerifySchema.parse(req.body);
    const challenge = await OtpChallenge.findOne({ phone }).sort({ createdAt: -1 });
    if (!challenge || challenge.expiresAt < new Date()) {
      return res.status(401).json({ message: 'OTP expired or not requested.' });
    }
    if (challenge.attempts >= 5) {
      await OtpChallenge.deleteMany({ phone });
      return res.status(429).json({ message: 'Too many invalid OTP attempts. Request a new code.' });
    }

    const valid = await bcrypt.compare(code, challenge.codeHash);
    if (!valid) {
      challenge.attempts += 1;
      await challenge.save();
      return res.status(401).json({ message: 'Invalid OTP code.' });
    }

    await OtpChallenge.deleteMany({ phone });

    let customer = await Customer.findOne({ phone });
    if (!customer) {
      customer = await Customer.create({
        name: name || `Player ${phone.slice(-4)}`,
        phone,
        role: 'CUSTOMER',
        lastLoginAt: new Date(),
      });
    } else {
      if (!customer.isActive) {
        return res.status(403).json({ message: 'This account has been deactivated.' });
      }
      customer.lastLoginAt = new Date();
      await customer.save();
    }

    return sendCustomerAuthResponse(res, customer, 200);
  } catch (err) {
    return next(err);
  }
});

router.post('/google', authLimiter, async (req, res, next) => {
  try {
    if (!isGoogleAuthConfigured()) {
      return res.status(503).json({
        message:
          'Google authentication is not configured. Set GOOGLE_CLIENT_ID in environment variables.',
        missingConfig: ['GOOGLE_CLIENT_ID'],
      });
    }

    const { credential } = googleLoginSchema.parse(req.body);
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
    let customer = await Customer.findOne({
      $or: [{ googleId: payload.sub }, { email }],
    });

    if (!customer) {
      customer = await Customer.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        avatarUrl: payload.picture || '',
        role: 'CUSTOMER',
        lastLoginAt: new Date(),
      });
    } else {
      if (!customer.isActive) {
        return res.status(403).json({ message: 'This account has been deactivated.' });
      }
      if (!customer.googleId) customer.googleId = payload.sub;
      if (!customer.avatarUrl && payload.picture) customer.avatarUrl = payload.picture;
      customer.lastLoginAt = new Date();
      await customer.save();
    }

    return sendCustomerAuthResponse(res, customer, 200);
  } catch (err) {
    return next(err);
  }
});

router.post('/forgot-password', authLimiter, async (req, res, next) => {
  try {
    if (!isSmtpConfigured()) {
      return res.status(503).json({
        message:
          'Password recovery email service is not configured. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS in environment variables.',
        missingConfig: ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'],
      });
    }

    const { email } = forgotPasswordSchema.parse(req.body);
    const customer = await Customer.findOne({ email: email.toLowerCase() });

    if (customer) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      customer.resetPasswordTokenHash = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');
      customer.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await customer.save();
      // Actual SMTP transport would dispatch rawToken to customer.email here
    }

    return res.json({
      message: 'If an account matches that email, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset-password', authLimiter, async (req, res, next) => {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const customer = await Customer.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!customer) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    customer.passwordHash = await bcrypt.hash(newPassword, 12);
    customer.resetPasswordTokenHash = undefined;
    customer.resetPasswordExpiresAt = undefined;
    await customer.save();

    return res.json({ message: 'Password updated successfully. You can now log in.' });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticateCustomer, (req, res) => {
  res.json({ customer: sanitizeCustomer(req.customer) });
});

router.patch('/profile', authenticateCustomer, async (req, res, next) => {
  try {
    const parsed = profileUpdateSchema.parse(req.body);
    if (parsed.name !== undefined) req.customer.name = parsed.name;
    if (parsed.defaultHostel !== undefined) {
      req.customer.defaultHostel = parsed.defaultHostel || null;
    }
    if (parsed.defaultRoom !== undefined) req.customer.defaultRoom = parsed.defaultRoom;

    await req.customer.save();
    return res.json({ customer: sanitizeCustomer(req.customer) });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(CUSTOMER_COOKIE_NAME, { path: '/' });
  res.json({ message: 'Logged out successfully.' });
});

export default router;
