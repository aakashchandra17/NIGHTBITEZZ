import { ZodError } from 'zod';
import { HttpError } from '../utils/inventory.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'API route not found' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: err.issues[0]?.message || 'Validation error',
      errors: err.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `An account or record with this ${field} already exists.`,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier format' });
  }

  if (err?.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors || {})[0]?.message || 'Validation failed';
    return res.status(400).json({ message: firstMsg });
  }

  const status = err?.statusCode || err?.status || 500;
  const message =
    status >= 500 ? 'Internal server error' : err?.message || 'Request failed';

  if (status >= 500) {
    console.error('[NIGHTBITE API Error]', err);
  }

  return res.status(status).json({ message });
}
