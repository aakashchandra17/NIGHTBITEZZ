import { Customer } from '../models/Customer.js';
import { Admin } from '../models/Admin.js';
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  verifyAdminToken,
  verifyCustomerToken,
} from '../utils/tokens.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export async function authenticateCustomer(req, res, next) {
  try {
    const token = req.cookies?.[CUSTOMER_COOKIE_NAME] || extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const payload = verifyCustomerToken(token);
    if (payload.role !== 'CUSTOMER' || payload.type !== 'customer') {
      return res.status(403).json({ message: 'Customer access required' });
    }

    const customer = await Customer.findById(payload.sub);
    if (!customer || !customer.isActive) {
      return res.status(401).json({ message: 'Invalid or deactivated account' });
    }

    req.customer = customer;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

export async function authenticateAdmin(req, res, next) {
  try {
    const bearer = extractBearerToken(req);
    const adminCookie = req.cookies?.[ADMIN_COOKIE_NAME];
    const customerCookie = req.cookies?.[CUSTOMER_COOKIE_NAME];

    const token = adminCookie || bearer;

    if (!token) {
      // If a customer is logged in and hits an admin endpoint without admin credentials -> 403
      if (customerCookie) {
        try {
          const custPayload = verifyCustomerToken(customerCookie);
          if (custPayload?.role === 'CUSTOMER') {
            return res.status(403).json({
              message: 'Forbidden: Customer accounts cannot access admin resources.',
            });
          }
        } catch {
          // ignore invalid customer cookie -> 401 below
        }
      }
      return res.status(401).json({ message: 'Admin authentication required' });
    }

    let payload;
    try {
      payload = verifyAdminToken(token);
    } catch {
      // Check if a customer bearer token was passed to an admin route -> 403
      try {
        const custPayload = verifyCustomerToken(token);
        if (custPayload?.role === 'CUSTOMER') {
          return res.status(403).json({
            message: 'Forbidden: Customer accounts cannot access admin resources.',
          });
        }
      } catch {
        // Not a valid customer token either
      }
      return res.status(401).json({ message: 'Invalid or expired admin session' });
    }

    if (payload.role !== 'ADMIN' || payload.type !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin role required' });
    }

    const admin = await Admin.findById(payload.sub);
    if (!admin || !admin.isActive || admin.role !== 'ADMIN') {
      return res.status(401).json({ message: 'Admin account unavailable' });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ message: 'Admin authentication failed' });
  }
}
